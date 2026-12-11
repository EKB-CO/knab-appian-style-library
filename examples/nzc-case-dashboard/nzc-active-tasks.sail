a!localVariables(
  local!activeTasks: a!refreshVariable(
    value: rule!NZC_GetActiveTasksByCaseID(
      caseId: ri!case['recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.fields.{681e9c6e-ae24-411e-953b-85e532fb564a}id']
    ),
    refreshAfter: "RECORD_ACTION"
  ),
  local!taskReportData: a!refreshVariable(
    value: if(
      a!isNotNullOrEmpty(ri!case),
      null,
      rule!NZC_GetTasksBySite(
        status: {0,1,3},
        processes: cons!NZC_TASK_PROCESSES,
        myTasksOnly: true
      )
    ),
    refreshInterval: 0.5
  ),
  local!activeTaskMaps: if(
    a!isNullOrEmpty(local!activeTasks),
    null,
    a!forEach(
      items: local!activeTasks,
      expression: a!localVariables(
        local!dueDate: a!addDateTime(
          startDateTime: fv!item['recordType!{6615bf74-0c98-44d4-a65d-0e7af96a662b}NZC Task.relationships.{88efd5cd-79f1-49c4-b9cf-85f725f7eca6}nzcTaskGroup.fields.{658e82a4-96ee-4856-8c50-41c3f9aaee81}startDateTime'],
          days: fv!item['recordType!{6615bf74-0c98-44d4-a65d-0e7af96a662b}NZC Task.fields.{513f848d-6f2e-48ed-9b65-4bd915731fd6}requiredDuration']
        ),
        a!map(
          isRecordAction: true,
          taskName: fv!item['recordType!{6615bf74-0c98-44d4-a65d-0e7af96a662b}NZC Task.fields.{de878200-2e77-448c-82ca-f3ba40c244db}name'],
          recordActionId: fv!item['recordType!{6615bf74-0c98-44d4-a65d-0e7af96a662b}NZC Task.fields.{5123f99e-f77f-4d23-a226-ece87c3d297c}id'],
          startProcessLink: null,
          assigneeType: fv!item['recordType!{6615bf74-0c98-44d4-a65d-0e7af96a662b}NZC Task.fields.{075e88d5-8b1d-4145-9213-7329d55da6ca}taskAssigneeType'],
          plant: fv!item['recordType!{6615bf74-0c98-44d4-a65d-0e7af96a662b}NZC Task.relationships.{514f134f-e79b-491e-8625-7e5fec72604b}nzcPlant'],
          dueDate: todate(local!dueDate),
          daysTilDue: tointeger(local!dueDate - today()),
          caseId: fv!item['recordType!{6615bf74-0c98-44d4-a65d-0e7af96a662b}NZC Task.relationships.{88efd5cd-79f1-49c4-b9cf-85f725f7eca6}nzcTaskGroup.relationships.{6cd3a3f6-ef76-4aba-a0d7-9035a4f7dbd0}nzcCase.fields.{681e9c6e-ae24-411e-953b-85e532fb564a}id'],
          isServiceRequest: false
        )
      )
    )
  ),
  local!taskReportMaps: if(
    a!isNullOrEmpty(local!taskReportData.data),
    null,
    a!forEach(
      items: local!taskReportData.data,
      expression: a!map(
        isRecordAction: false,
        taskName: a!localVariables(
          local!splitTaskName: split(fv!item.c0, " - "),
          index(local!splitTaskName, 1, fv!item.c0)
        ),
        recordActionId: null,
        startProcessLink: a!richTextDisplayField(
          labelPosition: "COLLAPSED",
          value: {
            a!richTextItem(
              text: a!localVariables(
                local!splitTaskName: split(fv!item.c0, " - "),
                index(local!splitTaskName, 1, fv!item.c0)
              ),
              link: a!processTaskLink(task: fv!item.dp0),
              linkStyle: "STANDALONE",
              color: "ACCENT"
            )
          }
        ),
        assigneeType: "POM",
        plant: fv!item.c8,
        dueDate: todate(fv!item.c3),
        daysTilDue: tointeger(todate(fv!item.c3) - today()),
        caseId: null,
        isServiceRequest: a!isNullOrEmpty(fv!item.c8)
      )
    )
  ),
  local!currentPageIndex: 1,
  local!batchSize: 10,
  local!combinedTasks: todatasubset(
    arrayToPage: a!match(
      value: null,

      whenTrue: a!isNullOrEmpty(local!activeTaskMaps),
      then: local!taskReportMaps,

      whenTrue: a!isNullOrEmpty(local!taskReportMaps),
      then: local!activeTaskMaps,

      default: union(
        local!activeTaskMaps,
        local!taskReportMaps
      )
    ),
    pagingConfiguration: a!pagingInfo(
      startIndex: local!currentPageIndex,
      batchSize: local!batchSize,
      sort: a!sortInfo(
        field: "dueDate",
        ascending: true
      )
    )
  ),
  {
    a!columnsLayout(
      columns: a!columnLayout(
        contents: {
          if(
            a!isNullOrEmpty(local!combinedTasks.data),
            {
              a!richTextDisplayField(
                value: {
                  char(10),
                  a!richTextIcon(
                    icon: "clipboard-alt",
                    size: "EXTRA_LARGE",
                    color: "SECONDARY"
                  ),
                  char(10),
                  a!richTextItem(text: { "No tasks." }),
                  char(10),
                  char(10),
                },
                align: "CENTER"
              )
            },
            if(
              and(
                a!isNotNullOrEmpty(ri!case),
                length(local!combinedTasks.data) > 3
              ),
              a!cardLayout(
                contents: a!forEach(
                  items: local!combinedTasks.data,
                  expression: rule!NZC_UiComponent_ActiveTaskCard(
                    isRecordAction: fv!item.isRecordAction,
                    recordActionId: fv!item.recordActionId,
                    startProcessLink: fv!item.startProcessLink,
                    assigneeType: fv!item.assigneeType,
                    plant: fv!item.plant,
                    dueDate: fv!item.dueDate,
                    daysTilDue: fv!item.daysTilDue,
                    taskName: fv!item.taskName,
                    caseId: fv!item.caseId,
                    isServiceRequest: fv!item.isServiceRequest
                  )
                ),
                height: "MEDIUM",
                style: "STANDARD",
                padding: "NONE",
                marginBelow: "STANDARD",
                showBorder: false,
                showShadow: false
              ),
              {
                a!forEach(
                  items: local!combinedTasks.data,
                  expression: rule!NZC_UiComponent_ActiveTaskCard(
                    isRecordAction: fv!item.isRecordAction,
                    recordActionId: fv!item.recordActionId,
                    startProcessLink: fv!item.startProcessLink,
                    assigneeType: fv!item.assigneeType,
                    plant: fv!item.plant,
                    dueDate: fv!item.dueDate,
                    daysTilDue: fv!item.daysTilDue,
                    taskName: fv!item.taskName,
                    caseId: fv!item.caseId,
                    isServiceRequest: fv!item.isServiceRequest
                  )
                ),
                a!richTextDisplayField()
              }
            )
          ),
          if(
            local!combinedTasks.totalCount < local!batchSize,
            {},
            rule!NZC_UiComponent_Paging(
              totalEvents: local!combinedTasks.totalCount,
              currentPageIndex: local!currentPageIndex,
              batchSize: local!batchSize
            )
          )
        },
        width: if(a!isNotNullOrEmpty(ri!columnWidth), ri!columnWidth, "AUTO")
      ),
      spacing: "NONE",
      alignVertical: "MIDDLE"
    )
  }
)