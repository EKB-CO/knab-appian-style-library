/*
 * HTML/CSS conversion of the test interface with columnsLayout, paragraphField, dateField, textField, and dateTimeField.
 * Built using the Appian Style Library vanilla JavaScript renderers.
 */
(function () {
  'use strict';
  const { createColumnsLayout } = window.AppianColumnsLayout;
  const { createParagraphField } = window.AppianParagraphField;
  const { createDateField } = window.AppianDateField;
  const { createTextField } = window.AppianTextField;

  // TODO: replace with the real renderer once a!dateTimeField is built (planned in library-manifest.json)
  function createDateTimeField({ label, labelPosition, helpTooltip, instructions, value, readOnly, disabled } = {}) {
    const wrapper = document.createElement('div');
    wrapper.className = 'af-field';
    wrapper.dataset.labelPosition = labelPosition || 'ABOVE';
    if (helpTooltip) {
      const lbl = document.createElement('div');
      lbl.className = 'af-label';
      lbl.innerHTML = `<span class="af-label-text">${label}</span><span class="af-help" title="${helpTooltip}">?</span>`;
      wrapper.appendChild(lbl);
    } else {
      const lbl = document.createElement('label');
      lbl.className = 'af-label';
      lbl.textContent = label;
      wrapper.appendChild(lbl);
    }
    const input = document.createElement('input');
    input.type = 'datetime-local';
    input.className = 'af-input';
    if (value) input.value = value;
    if (readOnly) input.readOnly = true;
    if (disabled) input.disabled = true;
    wrapper.appendChild(input);
    if (instructions) {
      const instr = document.createElement('div');
      instr.className = 'af-instructions';
      instr.textContent = instructions;
      wrapper.appendChild(instr);
    }
    return { element: wrapper };
  }

  function getTodayISO() {
    return new Date().toISOString().split('T')[0];
  }

  function getNowISO() {
    return new Date().toISOString().slice(0, 16);
  }

  // First columnsLayout: Paragraph, Date fields, and DateTime fields
  const layout1 = createColumnsLayout({
    columns: [
      {
        // Column 1: Paragraph Field
        contents: [
          createParagraphField({
            label: 'Paragraph',
            labelPosition: 'ABOVE',
            placeholder: 'Placeholder',
            instructions: 'Instructions',
            height: 'MEDIUM'
          }).element
        ]
      },
      {
        // Column 2: Date and DateTime Fields
        contents: [
          createDateField({
            label: 'Date',
            labelPosition: 'ADJACENT',
            helpTooltip: 'Help Tooltip Date',
            instructions: 'Instructions Date',
            marginAbove: 'LESS',
            marginBelow: 'LESS'
          }).element,
          createDateTimeField({
            label: 'Date & Time',
            labelPosition: 'ABOVE'
          }).element
        ]
      },
      {
        // Column 3: Empty
        contents: []
      }
    ]
  });

  // Text Field (with CENTER align mapped to 'CENTER')
  const textField = createTextField({
    label: 'Text',
    labelPosition: 'ABOVE',
    helpTooltip: 'Help Tooltip Text',
    placeholder: 'Placeholder Text',
    instructions: 'Instructions Instructions Instructions',
    characterLimit: 25,
    marginAbove: 'MORE',
    marginBelow: 'MORE',
    align: 'CENTER'
  });

  // Second columnsLayout: Date fields with different label positions
  const layout2 = createColumnsLayout({
    columns: [
      {
        // Column 1: Date Field with ABOVE label
        contents: [
          createDateField({
            label: 'Date',
            labelPosition: 'ABOVE'
          }).element
        ]
      },
      {
        // Column 2: Date Field with JUSTIFIED label and disabled state
        contents: [
          createDateField({
            label: 'Date',
            labelPosition: 'JUSTIFIED',
            value: getTodayISO(),
            disabled: true
          }).element
        ]
      },
      {
        // Column 3: Empty
        contents: []
      }
    ]
  });

  // Third columnsLayout: DateTime fields with different label positions
  const layout3 = createColumnsLayout({
    columns: [
      {
        // Column 1: DateTime Field with ABOVE label
        contents: [
          createDateTimeField({
            label: 'Date & Time',
            labelPosition: 'ABOVE'
          }).element
        ]
      },
      {
        // Column 2: DateTime Field with ADJACENT label, help tooltip, instructions, and read-only state
        contents: [
          createDateTimeField({
            label: 'Date & Time',
            labelPosition: 'ADJACENT',
            helpTooltip: 'hgv,jhv,j',
            instructions: 'lkj;lj;lhkhlkhjl',
            value: getNowISO(),
            readOnly: true
          }).element
        ]
      },
      {
        // Column 3: Empty
        contents: []
      }
    ]
  });

  // Append all elements to the app container
  const app = document.getElementById('app');
  app.append(layout1.element);
  app.append(textField.element);
  app.append(layout2.element);
  app.append(layout3.element);
})();
