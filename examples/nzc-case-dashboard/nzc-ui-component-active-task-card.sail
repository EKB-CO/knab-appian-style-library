a!cardLayout(
  contents: {
    a!columnsLayout(
      columns: {
        a!columnLayout(
          contents: {
            if(
              ri!isRecordAction,
              if(
                ri!caseId<=cons!NZC_ORIGINAL_CASE_MAXIMUM_ID,
                a!richTextDisplayField(
                  labelPosition: "COLLAPSED",
                  value: {
                    a!richTextIcon(
                      icon: "lock"
                    ),
                    " ",
                    a!richTextItem(
                      text: ri!taskName,
                      color: "ACCENT"
                    )
                  },
                  tooltip: "This task is locked. Create your own case to take action."
                ),
                a!recordActionField(
                  actions: {
                    a!recordActionItem(
                      action: 'recordType!{6615bf74-0c98-44d4-a65d-0e7af96a662b}NZC Task.actions.{31385d70-146f-4b59-8fee-f9af0d8edc80}takeActionOnTasks',
                      identifier: ri!recordActionId
                    )
                  },
                  style: "LINKS",
                  display: "LABEL",
                  openActionsIn: "DIALOG"
                )
              ),
              ri!startProcessLink
            ),
            a!columnsLayout(
              columns: {
                a!columnLayout(
                  contents: {
                    a!richTextDisplayField(
                      labelPosition: "COLLAPSED",
                      value: {
                        a!richTextItem(
                          text: {
                            if(
                              ri!isServiceRequest,
                              a!richTextItem(
                                text: {
                                  a!richTextItem(
                                    text: {
                                      a!richTextIcon(
                                        icon: "tools"
                                      )
                                    },
                                    size: "SMALL"
                                  ),
                                  " ",
                                  "Service"
                                }
                              ),
                              if(
                                ri!assigneeType = "POM",
                                a!richTextItem(
                                  text: {
                                    a!richTextItem(
                                      text: {
                                        a!richTextImage(
                                          image: a!documentImage(
                                            rule!NZC_RegionImage(
                                              regionId: ri!plant['recordType!{fd778a8a-741c-47fe-b7cf-95d238ec3809}NZC Plant.fields.{7200577d-e5d9-422f-9807-5418d197c4d1}regionId']
                                            ).flagImage
                                          )
                                        )
                                      },
                                      size: "SMALL"
                                    ),
                                    " ",
                                    ri!plant['recordType!{fd778a8a-741c-47fe-b7cf-95d238ec3809}NZC Plant.fields.{3bb890a3-03d3-417c-8649-affcafda7ab6}plantName']
                                  }
                                ),
                                a!richTextItem(
                                  text: {
                                    a!richTextIcon(
                                      icon: "leaf",
                                      color: cons!NZC_CUSTOM_ACCENT_COLOR
                                    ),
                                    " CSO"
                                  }
                                )
                              )
                            )
                          },
                          size: "SMALL"
                        )
                      },
                      marginBelow: "EVEN_LESS"
                    )
                  }
                ),
                a!columnLayout(
                  contents: {
                    a!richTextDisplayField(
                      labelPosition: "COLLAPSED",
                      value: {
                        a!richTextItem(
                          text: {
                            "Due: ",
                            text(ri!dueDate, "mmm dd"),
                            " ",
                            a!richTextIcon(
                              icon: if(
                                ri!daysTilDue < cons!NZC_TASK_DUE_DATE_SEVERITY[1],
                                "exclamation-triangle",
                                "clock-o"
                              ),
                              showWhen: ri!daysTilDue < cons!NZC_TASK_DUE_DATE_SEVERITY[2],
                              color: if(
                                ri!daysTilDue < cons!NZC_TASK_DUE_DATE_SEVERITY[1],
                                "NEGATIVE",
                                cons!NZC_WARN_COLOR
                              )
                            )
                          },
                          size: "SMALL"
                        )
                      }
                    )
                  }
                )
              }
            )
          },
          width: "9X"
        ),
        a!columnLayout(
          contents: {
            a!recordActionField(
              actions: {
                a!recordActionItem(
                  action: 'recordType!{6615bf74-0c98-44d4-a65d-0e7af96a662b}NZC Task.actions.{fa48aab7-771a-4890-bc64-2e555431ec91}skipTask',
                  identifier: ri!recordActionId
                )
              },
              display: "ICON",
              align: "END",
              style: "TOOLBAR"
            )
          },
          width: "1X"
        )
      },
      alignVertical: "MIDDLE"
    )
  },
  marginAbove: "NONE",
  marginBelow: "LESS",
  showBorder: false,
  showShadow: true,
  decorativeBarPosition: "START",
  decorativeBarColor: a!match(
    value: ri!daysTilDue,
    whenTrue: fv!value < cons!NZC_TASK_DUE_DATE_SEVERITY[1],
    then: "NEGATIVE",
    whenTrue: fv!value < cons!NZC_TASK_DUE_DATE_SEVERITY[2],
    then: cons!NZC_WARN_COLOR,
    default: "#fff"
  )
)