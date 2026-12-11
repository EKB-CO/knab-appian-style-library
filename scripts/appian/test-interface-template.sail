/* Replace {sailFunction} with the SAIL function name (e.g. a!dateTimeField).
   Adjust "value" in the readOnly column to match the component's value type
   (e.g. value: 1 for integer, value: today() for date, value: "text" for text). */
a!columnsLayout(
  columns: {
    a!columnLayout(contents: {
      a!{sailFunction}(label: "Normal", value: null, placeholder: "Placeholder text")
    }),
    a!columnLayout(contents: {
      a!{sailFunction}(label: "Disabled", value: null, disabled: true)
    }),
    a!columnLayout(contents: {
      a!{sailFunction}(label: "Read only", value: "Some value", readOnly: true)
    }),
    a!columnLayout(contents: {
      a!{sailFunction}(label: "With error", value: null, validations: {"This field is required."})
    })
  }
)
