// Plugin Figma to Magnolia CMS
// Genera dialoghi Magnolia dai componenti Figma

interface ComponentField {
  name: string;
  label: string;
  fieldType: string;
  required?: boolean;
  options?: string[];
  description?: string;
}

interface MagnoliaDialog {
  componentName: string;
  form: {
    properties: { [key: string]: any };
  };
}

// Mapping dei tipi di layer Figma ai field types Magnolia
function getFieldTypeFromNode(node: SceneNode): string {
  if (node.type === 'TEXT') {
    const textNode = node as TextNode;
    // Se il testo è lungo, usa richTextField
    return textNode.characters.length > 100 ? 'richTextField' : 'textField';
  }
  
  if (node.type === 'RECTANGLE' || node.type === 'FRAME') {
    // Verifica se contiene un'immagine
    const frameNode = node as RectangleNode | FrameNode;
    if ('fills' in frameNode && Array.isArray(frameNode.fills)) {
      const hasImage = frameNode.fills.some(fill => 
        fill.type === 'IMAGE'
      );
      if (hasImage) return 'damAssetField';
    }
    return 'componentField';
  }
  
  if (node.type === 'COMPONENT' || node.type === 'INSTANCE') {
    return 'componentField';
  }
  
  return 'textField';
}

// Analizza un componente e estrae i campi
function analyzeComponent(component: ComponentNode | ComponentSetNode): ComponentField[] {
  const fields: ComponentField[] = [];
  const processedNames = new Set<string>();

  function traverseNode(node: SceneNode) {
    // Salta layer nascosti o con nomi che iniziano con underscore
    if (!node.visible || node.name.startsWith('_')) {
      return;
    }

    // Cerca layer con nomi significativi
    const cleanName = node.name.toLowerCase()
      .replace(/\s+/g, '')
      .replace(/[^a-z0-9]/g, '');

    // Keywords per identificare campi comuni
    const keywords = {
      title: ['title', 'heading', 'headline'],
      description: ['description', 'text', 'body', 'content', 'paragraph'],
      image: ['image', 'img', 'picture', 'photo', 'background', 'bg'],
      link: ['link', 'url', 'href', 'cta', 'button'],
      icon: ['icon', 'logo']
    };

    let fieldName = node.name;
    let fieldType = getFieldTypeFromNode(node);

    // Identifica il tipo di campo basandosi sul nome
    for (const [key, patterns] of Object.entries(keywords)) {
      if (patterns.some(pattern => cleanName.includes(pattern))) {
        if (key === 'link' && fieldType === 'textField') {
          fieldType = 'linkField';
        } else if (key === 'image') {
          fieldType = 'damAssetField';
        } else if (key === 'description') {
          fieldType = 'richTextField';
        }
        
        if (!processedNames.has(cleanName)) {
          fields.push({
            name: cleanName,
            label: node.name,
            fieldType: fieldType,
            description: `Campo per ${node.name}`
          });
          processedNames.add(cleanName);
        }
        break;
      }
    }

    // Ricorsione sui figli
    if ('children' in node) {
      node.children.forEach(child => traverseNode(child));
    }
  }

  // Analizza le proprietà del componente (se Component Set)
  if (component.type === 'COMPONENT_SET') {
    const properties = component.componentPropertyDefinitions;
    if (properties) {
      for (const [propName, propDef] of Object.entries(properties)) {
        const cleanName = propName.toLowerCase().replace(/\s+/g, '');
        
        if (propDef.type === 'VARIANT') {
          fields.push({
            name: cleanName,
            label: propName,
            fieldType: 'selectField',
            options: propDef.variantOptions || [],
            description: `Variante: ${propName}`
          });
        } else if (propDef.type === 'BOOLEAN') {
          fields.push({
            name: cleanName,
            label: propName,
            fieldType: 'checkboxField',
            description: `Opzione: ${propName}`
          });
        } else if (propDef.type === 'TEXT') {
          fields.push({
            name: cleanName,
            label: propName,
            fieldType: 'textField',
            description: `Testo: ${propName}`
          });
        }
      }
    }
  }

  // Analizza i layer del componente
  if ('children' in component) {
    component.children.forEach(child => traverseNode(child));
  }

  return fields;
}

// Genera YAML per il dialogo Magnolia
function generateMagnoliaYAML(dialog: MagnoliaDialog): string {
  let yaml = `# Dialogo Magnolia per ${dialog.componentName}\n`;
  yaml += `# Generato automaticamente da Figma\n\n`;
  yaml += `form:\n`;
  yaml += `  properties:\n`;

  for (const [fieldName, fieldConfig] of Object.entries(dialog.form.properties)) {
    yaml += `    ${fieldName}:\n`;
    yaml += `      label: ${fieldConfig.label}\n`;
    yaml += `      fieldType: ${fieldConfig.fieldType}\n`;
    
    if (fieldConfig.required) {
      yaml += `      required: true\n`;
    }
    
    if (fieldConfig.description) {
      yaml += `      description: "${fieldConfig.description}"\n`;
    }
    
    if (fieldConfig.options && fieldConfig.options.length > 0) {
      yaml += `      options:\n`;
      fieldConfig.options.forEach((opt: string) => {
        yaml += `        - name: ${opt.toLowerCase()}\n`;
        yaml += `          label: ${opt}\n`;
      });
    }
    
    yaml += `\n`;
  }

  return yaml;
}

// Genera XML per il dialogo Magnolia (formato legacy)
function generateMagnoliaXML(dialog: MagnoliaDialog): string {
  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  xml += `<!-- Dialogo Magnolia per ${dialog.componentName} -->\n`;
  xml += `<!-- Generato automaticamente da Figma -->\n\n`;
  xml += `<form>\n`;
  xml += `  <properties>\n`;

  for (const [fieldName, fieldConfig] of Object.entries(dialog.form.properties)) {
    xml += `    <${fieldName}>\n`;
    xml += `      <label>${fieldConfig.label}</label>\n`;
    xml += `      <fieldType>${fieldConfig.fieldType}</fieldType>\n`;
    
    if (fieldConfig.required) {
      xml += `      <required>true</required>\n`;
    }
    
    if (fieldConfig.description) {
      xml += `      <description>${fieldConfig.description}</description>\n`;
    }
    
    if (fieldConfig.options && fieldConfig.options.length > 0) {
      xml += `      <options>\n`;
      fieldConfig.options.forEach((opt: string) => {
        xml += `        <option>\n`;
        xml += `          <name>${opt.toLowerCase()}</name>\n`;
        xml += `          <label>${opt}</label>\n`;
        xml += `        </option>\n`;
      });
      xml += `      </options>\n`;
    }
    
    xml += `    </${fieldName}>\n`;
  }

  xml += `  </properties>\n`;
  xml += `</form>\n`;

  return xml;
}

// Main plugin code
figma.showUI(__html__, { width: 400, height: 600, themeColors: true });

figma.ui.onmessage = async (msg) => {
  if (msg.type === 'analyze-selection') {
    const selection = figma.currentPage.selection;
    
    if (selection.length === 0) {
      figma.ui.postMessage({
        type: 'error',
        message: 'Seleziona almeno un componente per analizzarlo'
      });
      return;
    }

    const results = [];

    for (const node of selection) {
      if (node.type === 'COMPONENT' || node.type === 'COMPONENT_SET') {
        const fields = analyzeComponent(node as ComponentNode | ComponentSetNode);
        
        const dialog: MagnoliaDialog = {
          componentName: node.name,
          form: {
            properties: {}
          }
        };

        fields.forEach(field => {
          dialog.form.properties[field.name] = {
            label: field.label,
            fieldType: field.fieldType,
            required: field.required || false,
            description: field.description,
            options: field.options
          };
        });

        results.push({
          componentName: node.name,
          fields: fields,
          dialog: dialog
        });
      }
    }

    if (results.length === 0) {
      figma.ui.postMessage({
        type: 'error',
        message: 'Nessun componente valido selezionato. Seleziona Component o Component Set.'
      });
      return;
    }

    figma.ui.postMessage({
      type: 'analysis-complete',
      results: results
    });
  }

  if (msg.type === 'generate-dialogs') {
    const { results, format } = msg;
    const files = [];

    for (const result of results) {
      const dialog = result.dialog;
      let content = '';
      let extension = '';

      if (format === 'yaml') {
        content = generateMagnoliaYAML(dialog);
        extension = 'yaml';
      } else if (format === 'xml') {
        content = generateMagnoliaXML(dialog);
        extension = 'xml';
      }

      const fileName = `${dialog.componentName.toLowerCase().replace(/\s+/g, '-')}-dialog.${extension}`;
      
      files.push({
        name: fileName,
        content: content
      });
    }

    figma.ui.postMessage({
      type: 'dialogs-generated',
      files: files
    });
  }

  if (msg.type === 'cancel') {
    figma.closePlugin();
  }
};