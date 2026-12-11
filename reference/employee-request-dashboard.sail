a!localVariables(
  local!alerts: {
    a!map(
      userFullName: "John Smith",
      label: "Request Update",
      message: "Your laptop request has been approved and is being processed",
      timestamp: "09/06/2026 12:07:56 AM EST"
    ),
    a!map(
      userFullName: "Sarah Johnson",
      label: "Action Required",
      message: "Please provide additional details for your software license request",
      timestamp: "09/02/2026 10:00:55 AM EST"
    )
  },
  local!links: {
    a!map(
      icon: "file-text",
      label: "IT Request Guidelines"
    ),
    a!map(
      icon: "list",
      label: "Equipment Catalog"
    ),
    a!map(
      icon: "phone",
      label: "Support Contact"
    )
  },
  local!tasks: {
    a!map(
      assignedDate: "08/21/2026 05:18:31 PM EST",
      assignees: "John Smith",
      label: "Complete request details for REQ-1234"
    ),
    a!map(
      assignedDate: "08/10/2026 06:42:13 PM EST",
      assignees: "Sarah Johnson",
      label: "Review approved equipment list"
    )
  },

a!headerContentLayout(
  header: a!cardLayout(
    contents: {
       a!sideBySideLayout(
        items: {
          a!sideBySideItem(
            width: "MINIMIZE",
            item: a!richTextDisplayField(
              labelPosition: "COLLAPSED",
              value: {
                a!richTextItem(
                  text: "Employee Request Dashboard",
                  size: "MEDIUM_PLUS"
                )
              },
              marginBelow: "NONE",
              align: "LEFT"
            )
          )
        },
        alignVertical: "TOP"
      ) 
    },
    padding: "STANDARD",
    marginBelow: "NONE",
    showBorder: false,
    style: "#2A3445",
    height: "AUTO"
  ),
  contents: {
    a!columnsLayout(
      columns: {
        a!columnLayout(
          width: if(
            a!isPageWidth({ "TABLET_LANDSCAPE", "DESKTOP_NARROW" }),
            "NARROW",
            "NARROW_PLUS"
          ),
          contents: {
            a!sectionLayout(
              labelSize: "MEDIUM",
              labelColor: "STANDARD",
              labelHeadingTag: "H2",
              contents: {
                a!sideBySideLayout(
                  items: {
                    a!sideBySideItem(
                      width: "MINIMIZE",
                      item: a!richTextDisplayField(
                        labelPosition: "COLLAPSED",
                        value: {
                          a!richTextItem(
                            text: "Alerts",
                            style: "STRONG",
                            size: "MEDIUM_PLUS"
                          )
                        }
                      )
                    ),
                    a!sideBySideItem(
                      width: "MINIMIZE",
                      item: a!tagField(
                        labelPosition: "COLLAPSED",
                        tags: {
                          a!tagItem(
                            text: length(local!alerts),
                            backgroundColor: "NEGATIVE"
                          )
                        },
                        size: "SMALL"
                      )
                    )
                  },
                  alignVertical: "MIDDLE"
                ),
                a!forEach(
                  items: local!alerts,
                  expression:    rule!AD_CMPT_LandingPageAlertCard(alert: fv!item)

                )

              },
              marginBelow: "STANDARD"
            ),
            a!sectionLayout(
              labelSize: "MEDIUM",
              labelColor: "STANDARD",
              labelHeadingTag: "H2",
              contents: {
                a!sideBySideLayout(
                  items: {
                    a!sideBySideItem(
                      width: "MINIMIZE",
                      item: a!richTextDisplayField(
                        labelPosition: "COLLAPSED",
                        value: {
                          a!richTextItem(
                            text: "Tasks",
                            style: "STRONG",
                            size: "MEDIUM_PLUS"
                          )
                        }
                      )
                    ),
                    a!sideBySideItem(
                      width: "MINIMIZE",
                      item: a!tagField(
                        labelPosition: "COLLAPSED",
                        tags: {
                          a!tagItem(
                            text: length(local!tasks),
                            backgroundColor: "NEGATIVE"
                          )
                        },
                        size: "SMALL"
                      )
                    )
                  },
                  alignVertical: "MIDDLE"
                ),
                a!forEach(
                  items: local!tasks,
                  expression:    rule!AD_CMPT_LandingPageTaskCard(task: fv!item)

                )

              },
              marginBelow: "STANDARD"
            )
          }
        ),
        a!columnLayout(
          width: "AUTO",
          contents: {
            a!sectionLayout(
              label: "My Recent Requests",
              labelSize: "MEDIUM",
              labelColor: "STANDARD",
              labelHeadingTag: "H2",
              contents: {
                a!cardLayout(
                  contents: {
                    a!gridField(
                      label: "",
                      labelPosition: "ABOVE",
                      data: 'recordType!{3feb01fe-e92b-40e0-93f7-9f70a54ca531}AD Request',
                      columns: {
                        a!gridColumn(
                          label: "Request ID",
                          sortField: 'recordType!{3feb01fe-e92b-40e0-93f7-9f70a54ca531}AD Request.fields.{fb194fb1-fd2a-43d3-99d1-a42cd265ced1}requestId',
                          value: a!linkField(
                            links: {
                              a!recordLink(
                                label: fv!row['recordType!{3feb01fe-e92b-40e0-93f7-9f70a54ca531}AD Request.fields.{fb194fb1-fd2a-43d3-99d1-a42cd265ced1}requestId'],
                                recordType: 'recordType!{3feb01fe-e92b-40e0-93f7-9f70a54ca531}AD Request',
                                identifier: fv!identifier
                              )
                            }
                          )
                        ),
                        a!gridColumn(
                          label: "Request Type",
                          sortField: 'recordType!{3feb01fe-e92b-40e0-93f7-9f70a54ca531}AD Request.relationships.{765f8dd1-8022-4062-8efc-502a5e6f5c77}refRequestType.fields.{01399a39-e29a-4dcd-a0e2-523e47dc9bb6}value',
                          value: fv!row['recordType!{3feb01fe-e92b-40e0-93f7-9f70a54ca531}AD Request.relationships.{765f8dd1-8022-4062-8efc-502a5e6f5c77}refRequestType.fields.{01399a39-e29a-4dcd-a0e2-523e47dc9bb6}value']
                        ),
                        a!gridColumn(
                          label: "Description",
                          sortField: 'recordType!{3feb01fe-e92b-40e0-93f7-9f70a54ca531}AD Request.fields.{e1b6d4d9-0a27-474e-82d5-0007796171be}description',
                          value: fv!row['recordType!{3feb01fe-e92b-40e0-93f7-9f70a54ca531}AD Request.fields.{e1b6d4d9-0a27-474e-82d5-0007796171be}description']
                        ),
                        a!gridColumn(
                          label: "Status",
                          sortField: 'recordType!{3feb01fe-e92b-40e0-93f7-9f70a54ca531}AD Request.relationships.{550c5caa-af47-4932-9978-07d9a1f79ae0}refRequestStatus.fields.{fbee8f30-09c3-4dd8-8fc1-06c8806a67dd}value',
                          value: fv!row['recordType!{3feb01fe-e92b-40e0-93f7-9f70a54ca531}AD Request.relationships.{550c5caa-af47-4932-9978-07d9a1f79ae0}refRequestStatus.fields.{fbee8f30-09c3-4dd8-8fc1-06c8806a67dd}value']
                        ),
                        a!gridColumn(
                          label: "Submission Date",
                          sortField: 'recordType!{3feb01fe-e92b-40e0-93f7-9f70a54ca531}AD Request.fields.{030cf792-d869-4af3-93a0-932e09e17602}submissionDate',
                          value: fv!row['recordType!{3feb01fe-e92b-40e0-93f7-9f70a54ca531}AD Request.fields.{030cf792-d869-4af3-93a0-932e09e17602}submissionDate']
                        )
                      },
                      pageSize: 5,
                      rowHeader: 1,
                      showSearchBox: true,
                      showRefreshButton: true,
                      borderStyle: "LIGHT",
                      shadeAlternateRows: false,
                      pagingControls: "ROW_COUNT",
                      refreshAfter: "RECORD_ACTION"
                    )
                  },
                  shape: "SEMI_ROUNDED",
                  padding: "LESS",
                  marginBelow: "STANDARD",
                  showBorder: true,
                  style: "NONE",
                  height: "AUTO"
                )
              },
              marginBelow: "STANDARD"
            )
          }
        ),
        a!columnLayout(
          width: if(
            a!isPageWidth({ "TABLET_LANDSCAPE", "DESKTOP_NARROW" }),
            "NARROW",
            "NARROW_PLUS"
          ),
          contents: {
            a!sectionLayout(
              label: "Quick Action",
              labelSize: "MEDIUM",
              labelColor: "STANDARD",
              labelHeadingTag: "H2",
              contents: {
                a!recordActionField(
                  actions: a!recordActionItem(
                    action: 'recordType!{3feb01fe-e92b-40e0-93f7-9f70a54ca531}AD Request.actions.{49e36286-88e0-441c-a06f-3c18b25bb067}newRequest'
                  ),
                  style: "SIDEBAR",
                  display: "LABEL_AND_ICON",
                  align: "CENTER"
                )
              },
              marginBelow: "STANDARD"
            ),
            a!sectionLayout(
              label: "Quick Links",
              labelSize: "MEDIUM",
              labelColor: "STANDARD",
              labelHeadingTag: "H2",
              contents: {
                a!forEach(
                  items: local!links,
                  expression: a!richTextDisplayField(
                    labelPosition: "COLLAPSED",
                    value: {
                      a!richTextItem(
                        text: {
                          a!richTextIcon(
                            icon: fv!item.icon,
                            color: "ACCENT"
                          ),
                          " ",
                          fv!item.label
                        },
                        color: "ACCENT"
                      )
                    },
                    marginBelow: "NONE",
                    align: "LEFT"
                  )
                )

              },
              marginBelow: "STANDARD"
            )
          }
        )
      },
      marginAbove: "STANDARD",
      stackWhen: {
        "TABLET_PORTRAIT",
        "PHONE"
      }
    )
  },
  backgroundColor: "#fbfbfb"
)
)
