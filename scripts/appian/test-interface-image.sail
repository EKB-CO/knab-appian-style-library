a!columnsLayout(
  columns: {
    a!columnLayout(contents: {
      a!imageField(
        label: "ICON size",
        size: "ICON",
        images: {
          a!webImage(source: "https://picsum.photos/16/16", altText: "icon")
        }
      )
    }),
    a!columnLayout(contents: {
      a!imageField(
        label: "MEDIUM size",
        size: "MEDIUM",
        images: {
          a!webImage(source: "https://picsum.photos/120/120", altText: "medium")
        }
      )
    }),
    a!columnLayout(contents: {
      a!imageField(
        label: "AVATAR style SMALL",
        size: "SMALL",
        style: "AVATAR",
        images: {
          a!webImage(source: "https://picsum.photos/58/58", altText: "avatar")
        }
      )
    }),
    a!columnLayout(contents: {
      a!imageField(
        label: "FIT size",
        size: "FIT",
        images: {
          a!webImage(source: "https://picsum.photos/300/200", altText: "fit")
        }
      )
    })
  }
)
