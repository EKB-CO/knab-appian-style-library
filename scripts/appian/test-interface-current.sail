a!columnsLayout(
  columns: {
    a!columnLayout(contents: {
      a!billboardLayout(
        backgroundColor: "#f0f0f0",
        height: "EXTRA_SHORT",
        overlay: a!fullOverlay(
          contents: {
            a!richTextDisplayField(value: a!richTextItem(text: "EXTRA_SHORT"))
          }
        )
      )
    }),
    a!columnLayout(contents: {
      a!billboardLayout(
        backgroundColor: "#d0e8f0",
        height: "SHORT",
        overlay: a!fullOverlay(
          contents: {
            a!richTextDisplayField(value: a!richTextItem(text: "SHORT"))
          }
        )
      )
    }),
    a!columnLayout(contents: {
      a!billboardLayout(
        backgroundColor: "#c0d8e8",
        height: "MEDIUM",
        overlay: a!fullOverlay(
          contents: {
            a!richTextDisplayField(value: a!richTextItem(text: "MEDIUM"))
          }
        )
      )
    }),
    a!columnLayout(contents: {
      a!billboardLayout(
        backgroundColor: "#b0c8d8",
        height: "TALL",
        overlay: a!fullOverlay(
          contents: {
            a!richTextDisplayField(value: a!richTextItem(text: "TALL"))
          }
        )
      )
    })
  }
)