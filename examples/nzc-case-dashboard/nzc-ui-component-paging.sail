a!localVariables(
  local!totalItems: ri!totalEvents,
  /*calculate last page index*/
  local!lastPossiblePageIndex: if(
    mod(
      local!totalItems,
      ri!batchSize
    ) = 0,
    local!totalItems - ri!batchSize - 1,
    local!totalItems - mod(
      local!totalItems,
      ri!batchSize
    ) + 1
  ),
  /*catch the last page*/
  local!currentPageEnd: if(
    (
      ri!currentPageIndex + ri!batchSize - 1
    ) > local!totalItems,
    local!totalItems,
    ri!currentPageIndex + ri!batchSize - 1
  ),
  a!richTextDisplayField(
    value: {
      a!richTextItem(
        text: {
          a!richTextIcon(
            icon: "angle-double-left",
            link: a!dynamicLink(
              saveInto: a!save(
                target: ri!currentPageIndex,
                value: 1
              ),
              showWhen: ri!currentPageIndex > 1
            ),
            linkStyle: "STANDALONE",
            color: if(
              ri!currentPageIndex > 1,
              "ACCENT",
              "SECONDARY"
            ),
            size: "MEDIUM"
          ),
          "  ",
          a!richTextIcon(
            icon: "angle-left",
            link: a!dynamicLink(
              saveInto: a!save(
                target: ri!currentPageIndex,
                value: ri!currentPageIndex - ri!batchSize
              ),
              showWhen: ri!currentPageIndex > 1
            ),
            linkStyle: "STANDALONE",
            color: if(
              ri!currentPageIndex > 1,
              "ACCENT",
              "SECONDARY"
            ),
            size: "MEDIUM"
          ),
          " ",
          ri!currentPageIndex & " - " & local!currentPageEnd,
          " of " & local!totalItems,
          " ",
          a!richTextIcon(
            icon: "angle-right",
            link: a!dynamicLink(
              saveInto: a!save(
                target: ri!currentPageIndex,
                value: ri!currentPageIndex + ri!batchSize
              ),
              showWhen: local!currentPageEnd < local!lastPossiblePageIndex
            ),
            linkStyle: "STANDALONE",
            color: if(
              local!currentPageEnd < local!lastPossiblePageIndex,
              "ACCENT",
              "SECONDARY"
            ),
            size: "MEDIUM"
          ),
          "  ",
          a!richTextIcon(
            icon: "angle-double-right",
            link: a!dynamicLink(
              saveInto: a!save(
                target: ri!currentPageIndex,
                value: local!lastPossiblePageIndex
              ),
              showWhen: local!currentPageEnd < local!lastPossiblePageIndex
            ),
            linkStyle: "STANDALONE",
            color: if(
              local!currentPageEnd < local!lastPossiblePageIndex,
              "ACCENT",
              "SECONDARY"
            ),
            size: "MEDIUM"
          ),
          "  "
        },
        style: "STRONG"
      )
    },
    align: "RIGHT",
    marginAbove: "STANDARD"
  )
)