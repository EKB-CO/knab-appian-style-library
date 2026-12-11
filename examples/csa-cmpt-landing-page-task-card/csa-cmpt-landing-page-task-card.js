/**
 * Vanilla JS conversion of rule!CSA_CMPT_LandingPageTaskCard.
 * Depends on: AppianCardLayout, AppianSideBySideLayout, AppianStampField,
 *             AppianRichTextDisplayField, AppianIcons (window globals).
 */
(function () {
  'use strict';

  const DEMO_TASKS = [
    { assignedDate: '09/26/2026 03:37:37 AM EST', assignees: 'John Doe',      label: 'Follow up with Tech Solutions Inc.'         },
    { assignedDate: '10/01/2026 08:51:42 PM EST', assignees: 'Jane Smith',    label: 'Send proposal to Global Innovations'         },
    { assignedDate: '10/05/2026 10:15:00 AM EST', assignees: 'Michael Brown', label: 'Schedule discovery call with Apex Corp'      },
    { assignedDate: '10/10/2026 01:20:30 PM EST', assignees: 'Emily Davis',   label: 'Review contract terms for Vertex LLC'        },
    { assignedDate: '10/14/2026 04:45:10 PM EST', assignees: 'John Doe',      label: 'Prepare demo presentation for Nexus Systems' },
    { assignedDate: '10/18/2026 09:10:55 AM EST', assignees: 'Jane Smith',    label: 'Send pricing options to Quantum Industries'  },
    { assignedDate: '10/22/2026 11:30:00 AM EST', assignees: 'Michael Brown', label: 'Finalize onboarding steps for Pinnacle Group'},
  ];

  /**
   * @param {{ assignedDate: string, assignees: string, label: string }} task
   */
  function createTaskCard(task) {
    // Row 1: stamp + label
    const stamp = AppianStampField.createStampField({
      icon: 'CHECK-SQUARE-O',
      backgroundColor: '#2A3445',
      size: 'TINY',
    });

    const labelField = AppianRichTextDisplayField.createRichTextDisplayField({
      labelPosition: 'COLLAPSED',
      marginBelow: 'NONE',
      preventWrapping: true,
      value: [
        { type: 'richTextItem', text: task.label, color: 'STANDARD', style: 'STRONG', size: 'MEDIUM' },
      ],
    });

    const row1 = AppianSideBySideLayout.createSideBySideLayout({
      alignVertical: 'MIDDLE',
      spacing: 'STANDARD',
      marginBelow: 'LESS',
      items: [
        { width: 'MINIMIZE', item: stamp.element },
        { item: labelField.element },
      ],
    });

    // Row 2: assignees + date
    const assigneesField = AppianRichTextDisplayField.createRichTextDisplayField({
      labelPosition: 'COLLAPSED',
      preventWrapping: true,
      value: [
        { type: 'richTextIcon', icon: 'user',    color: 'SECONDARY', size: 'SMALL' },
        ' ',
        { type: 'richTextItem', text: task.assignees, size: 'SMALL', color: 'SECONDARY' },
      ],
    });

    const dateField = AppianRichTextDisplayField.createRichTextDisplayField({
      labelPosition: 'COLLAPSED',
      value: [
        { type: 'richTextIcon', icon: 'clock-o', color: 'SECONDARY', size: 'SMALL' },
        ' ',
        { type: 'richTextItem', text: task.assignedDate, color: 'SECONDARY', size: 'SMALL' },
      ],
    });

    const row2 = AppianSideBySideLayout.createSideBySideLayout({
      alignVertical: 'MIDDLE',
      items: [
        { item: assigneesField.element },
        { width: 'MINIMIZE', item: dateField.element },
      ],
    });

    return AppianCardLayout.createCardLayout({
      shape: 'SEMI_ROUNDED',
      padding: 'STANDARD',
      marginBelow: 'LESS',
      showBorder: true,
      style: '#FFFFFF',
      contents: [row1.element, row2.element],
    });
  }

  function mount() {
    const root = document.getElementById('app');
    if (!root) return;

    const wrapper = document.createElement('div');
    wrapper.style.cssText = 'max-width: 480px; margin: 24px auto; padding: 0 16px;';

    for (const task of DEMO_TASKS) {
      wrapper.appendChild(createTaskCard(task).element);
    }

    root.appendChild(wrapper);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
