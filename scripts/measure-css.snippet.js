(function() {
  // The four columns contain: [0]=normal, [1]=disabled, [2]=readOnly, [3]=error
  // Adapt the selector below before running:
  //   text/integer/date/dateTime/encrypted/decimal: 'input'
  //   paragraph: 'textarea'
  //   dropdown:  'select'
  //   checkbox/radio: adjust to the wrapper element and extract color/border from it

  function rgb2hex(rgb) {
    if (!rgb || rgb === 'rgba(0, 0, 0, 0)') return 'transparent';
    const m = rgb.match(/\d+/g);
    if (!m) return rgb;
    return '#' + m.slice(0,3).map(n => (+n).toString(16).padStart(2,'0')).join('');
  }

  const inputs = document.querySelectorAll('input, textarea, select');
  const results = {};

  if (inputs[0]) {
    const s = getComputedStyle(inputs[0]);
    results.normal = {
      borderColor:   rgb2hex(s.borderTopColor),
      borderWidth:   s.borderTopWidth,
      borderRadius:  s.borderTopLeftRadius,
      height:        s.height,
      paddingTop:    s.paddingTop,
      paddingRight:  s.paddingRight,
      paddingBottom: s.paddingBottom,
      paddingLeft:   s.paddingLeft,
      fontSize:      s.fontSize,
      lineHeight:    s.lineHeight,
      bg:            rgb2hex(s.backgroundColor),
      color:         rgb2hex(s.color),
      fontFamily:    s.fontFamily
    };
  }
  if (inputs[1]) {
    const s = getComputedStyle(inputs[1]);
    results.disabled = {
      bg:          rgb2hex(s.backgroundColor),
      color:       rgb2hex(s.color),
      borderColor: rgb2hex(s.borderTopColor),
      cursor:      s.cursor,
      opacity:     s.opacity
    };
  }
  if (inputs[2]) {
    const s = getComputedStyle(inputs[2]);
    results.readOnly = {
      bg:          rgb2hex(s.backgroundColor),
      color:       rgb2hex(s.color),
      borderColor: rgb2hex(s.borderTopColor)
    };
  }
  if (inputs[3]) {
    const s = getComputedStyle(inputs[3]);
    results.error = {
      borderColor: rgb2hex(s.borderTopColor)
    };
  }

  // NOTE: focus-state measurement via programmatic .focus() is unreliable in CDP eval.
  // --{prefix}-focus-border-color is confirmed as #1d659c across all library components.
  // Set it to that value and mark it: /* measured: shared-accent */

  return JSON.stringify(results, null, 2);
})()
