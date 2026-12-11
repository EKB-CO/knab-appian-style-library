a!headerContentLayout(
  header: {},
  contents: {
    a!columnsLayout(
      columns: {
        a!columnLayout(
          contents: {
            rule!NZC_SectionWrapperUiComponent(
              label: "Active Tasks",
              wrapperContents: {
                rule!NZC_ActiveTasks(
                  case: null,
                  columnWidth: "MEDIUM"
                )
              }
            )
          },
          width: "MEDIUM"
        ),
        a!columnLayout(
          contents: {
            rule!NZC_SectionWrapperUiComponent(
              label: "All Cases",
              wrapperContents: a!cardLayout(
                contents: {
                  a!gridField_24r3(
                    data: a!recordData(
                      recordType: 'recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case',
                      relatedRecordData: a!relatedRecordData(
                        relationship: 'recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.relationships.{d644a43d-f482-4b9b-99fb-a9052050e902}nzcTaskGroup',
                        limit: 1,
                        sort: a!sortInfo(
                          field: 'recordType!{1c907a87-e38f-4fc0-b9b8-3e6906a0805b}NZC Task Group.fields.{197bce8c-b441-429f-a755-85c225b4125b}order',
                          ascending: true
                        ),
                        filters: {
                          a!queryFilter(
                            field: 'recordType!{1c907a87-e38f-4fc0-b9b8-3e6906a0805b}NZC Task Group.fields.{d1eb26eb-3d8f-4476-b51e-8fcbfc902e61}taskGroupStatus',
                            operator: "=",
                            value: cons!NZC_TASK_GROUP_STATUS[1]
                          )
                        }
                      )
                    ),
                    columns: {
                      a!gridColumn(
                        label: "Name",
                        sortField: 'recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.fields.{2aaca276-76e1-4f0c-8fd2-d45dceb89a41}name',
                        value: a!richTextDisplayField(
                          value: {
                            a!richTextItem(
                              text: {
                                fv!row['recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.fields.{2aaca276-76e1-4f0c-8fd2-d45dceb89a41}name']
                              },
                              link: a!recordLink(
                                recordType: 'recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case',
                                identifier: fv!identifier
                              ),
                              linkStyle: "STANDALONE",
                              size: "MEDIUM"
                            ),
                            char(10),
                            a!richTextItem(
                              text: {
                                a!richTextItem(
                                  text: {
                                    a!richTextIcon(
                                      icon: fv!row['recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.relationships.{11709256-3edf-4d81-9e94-e1f0f84b2fdc}nzcCaseType.fields.{eb9aab61-9ad4-4084-a500-f1ef8c3169a2}icon']
                                    ),
                                    " "
                                  }
                                ),
                                fv!row['recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.relationships.{11709256-3edf-4d81-9e94-e1f0f84b2fdc}nzcCaseType.fields.{9148c2dc-76f0-4c1d-a31c-d1fb3e656c81}label'],
                                if(a!isPageWidth("PHONE"), char(10), " | "),
                                a!richTextIcon(icon: "calendar"),
                                " ",
                                text(
                                  fv!row['recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.fields.{b5774e8b-a9d0-45c2-85c0-10fec364c27f}createdOn'],
                                  "MM/DD/YYYY HH:MMam/pm"
                                )
                              },
                              color: "SECONDARY"
                            )
                          }
                        ),
                        width: if(a!isPageWidth("PHONE"), "MEDIUM", "AUTO")
                      ),
                      a!gridColumn(
                        label: "Priority",
                        sortField: 'recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.fields.{681e9c6e-ae24-411e-953b-85e532fb564a}id',
                        value: a!richTextDisplayField(
                          value: {
                            a!richTextIcon(
                              icon: fv!row['recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.relationships.{60932b18-0069-495f-9562-2a4b416865af}nzcCasePriority.fields.{daf18ff8-63c9-41c5-85a2-5409e8c9a9f4}icon'],
                              caption: fv!row['recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.relationships.{60932b18-0069-495f-9562-2a4b416865af}nzcCasePriority.fields.{2409d34c-7f91-4286-a450-fdf93e03a82d}label'],
                              color: fv!row['recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.relationships.{60932b18-0069-495f-9562-2a4b416865af}nzcCasePriority.fields.{ff03cf25-d27d-4323-8975-c621075bab2c}color'],
                              size: "LARGE"
                            )
                          }
                        ),
                        align: "CENTER",
                        width: if(
                          a!isPageWidth("PHONE"),
                          "NARROW",
                          "NARROW_PLUS"
                        )
                      ),
                      a!gridColumn(
                        label: "Status",
                        sortField: 'recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.fields.{c352c6b4-4199-4eb5-b473-0b268648cb10}statusId',
                        value: a!richTextDisplayField(
                          value: {
                            a!richTextIcon(
                              icon: fv!row['recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.relationships.{59de7399-85e5-4db2-ae13-1590f2955b36}nzcCaseStatus.fields.{199a0b1c-e902-490d-802d-549f85be0e5e}icon'],
                              caption: if(
                                fv!row['recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.fields.{c352c6b4-4199-4eb5-b473-0b268648cb10}statusId'] = cons!NZC_TASK_GROUP_STATUS_ID,
                                fv!row['recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.relationships.{d644a43d-f482-4b9b-99fb-a9052050e902}nzcTaskGroup.fields.{922c5189-6e56-4af0-896e-ee1319da2ff0}name'],
                                fv!row['recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.relationships.{59de7399-85e5-4db2-ae13-1590f2955b36}nzcCaseStatus.fields.{02b1e5ad-db00-4b4c-a86a-6ca557c5eec3}label']
                              ),
                              color: fv!row['recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.relationships.{59de7399-85e5-4db2-ae13-1590f2955b36}nzcCaseStatus.fields.{9eae4879-2cfd-43db-a72c-1e641646e807}color'],
                              size: if(
                                a!isPageWidth("PHONE"),
                                "MEDIUM_PLUS",
                                "STANDARD"
                              )
                            ),
                            a!richTextItem(
                              text: " " & if(
                                fv!row['recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.fields.{c352c6b4-4199-4eb5-b473-0b268648cb10}statusId'] = cons!NZC_TASK_GROUP_STATUS_ID,
                                fv!row['recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.relationships.{d644a43d-f482-4b9b-99fb-a9052050e902}nzcTaskGroup.fields.{922c5189-6e56-4af0-896e-ee1319da2ff0}name'],
                                fv!row['recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.relationships.{59de7399-85e5-4db2-ae13-1590f2955b36}nzcCaseStatus.fields.{02b1e5ad-db00-4b4c-a86a-6ca557c5eec3}label']
                              ),
                              showWhen: not(a!isPageWidth("PHONE"))
                            )
                          },
                          preventWrapping: true
                        ),
                        align: if(
                          a!isPageWidth("PHONE"),
                          "CENTER",
                          "START"
                        ),
                        width: if(
                          a!isPageWidth("PHONE"),
                          "NARROW",
                          "MEDIUM"
                        )
                      ),
                      a!gridColumn(
                        label: "",
                        value: 
                        rule!NZC_UiComponent_UserPhoto(
                          photoId:  rule!NZC_GetEmployeePhotoById(photoId: fv!row['recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.relationships.{a8983e1b-17a5-4d85-a3b4-1f4a9d8da959}nzcUtilityPlant.relationships.{d6b644e6-4ee5-4f07-a65d-607a5f21c7be}nzcEmployee.fields.{c962d799-9e62-45c2-bb1e-b437293520e8}photoId']),
                          imageSize: "SMALL",
                          isUser: isusernametaken(
                            fv!row['recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.fields.{9405aee9-2e36-4ccf-84fa-b1a090f1eb39}createdBy']
                          ),
                          username: fv!row['recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.fields.{9405aee9-2e36-4ccf-84fa-b1a090f1eb39}createdBy']
                        ),
                        align: "END",
                        width: "ICON"
                      ),
                      a!gridColumn(
                        label: "Creator",
                        sortField: 'recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.fields.{9405aee9-2e36-4ccf-84fa-b1a090f1eb39}createdBy',
                        value: a!richTextDisplayField(
                          value: {
                            a!richTextItem(
                              text: a!localVariables(
                                local!pomSplit: proper(
                                  split(
                                    fv!row['recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.relationships.{a8983e1b-17a5-4d85-a3b4-1f4a9d8da959}nzcUtilityPlant.fields.{f0a402fa-db36-4741-ae56-e827ee79fdd0}plantOwner'],
                                    "."
                                  )
                                ),
                                if(
                                  isusernametaken(
                                    fv!row['recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.fields.{9405aee9-2e36-4ccf-84fa-b1a090f1eb39}createdBy']
                                  ),
                                  {
                                    user(
                                      fv!row['recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.fields.{9405aee9-2e36-4ccf-84fa-b1a090f1eb39}createdBy'],
                                      "lastName"
                                    ) & ", " & user(
                                      fv!row['recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.fields.{9405aee9-2e36-4ccf-84fa-b1a090f1eb39}createdBy'],
                                      "firstName"
                                    )
                                  },
                                  local!pomSplit[2] & ", " & local!pomSplit[1]
                                )
                              ),
                              size: "MEDIUM"
                            ),
                            char(10),
                            a!richTextItem(
                              text: {
                                a!richTextImage(
                                  image: a!documentImage(
                                    rule!NZC_RegionImage(
                                      regionId: fv!row['recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.relationships.{a8983e1b-17a5-4d85-a3b4-1f4a9d8da959}nzcUtilityPlant.fields.{7200577d-e5d9-422f-9807-5418d197c4d1}regionId']
                                    ).flagImage
                                  )
                                )
                              },
                              size: "SMALL"
                            ),
                            " ",
                            fv!row['recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.relationships.{a8983e1b-17a5-4d85-a3b4-1f4a9d8da959}nzcUtilityPlant.fields.{3bb890a3-03d3-417c-8649-affcafda7ab6}plantName']
                          }
                        ),
                        align: "START",
                        width: if(
                          a!isPageWidth("PHONE"),
                          "NARROW_PLUS",
                          "AUTO"
                        )
                      ),
                      a!gridColumn(
                        label: "Tasks Completed",
                        value: if(
                          and(
                            a!isNotNullOrEmpty(
                              fv!row['recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.fields.{f514c750-5a7d-4be9-a52e-499b0a266c0c}totalTasksCount']
                            ),
                            tointeger(
                              fv!row['recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.fields.{f514c750-5a7d-4be9-a52e-499b0a266c0c}totalTasksCount']
                            ) <> 0
                          ),
                          a!progressBarField(
                            percentage: fv!row['recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.fields.{e55f8999-2cdc-410a-bd9e-c3944016e92b}completedTasksCount'] / fv!row['recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.fields.{f514c750-5a7d-4be9-a52e-499b0a266c0c}totalTasksCount'] * 100,
                            color: cons!NZC_CUSTOM_ACCENT_COLOR,
                            style: "THIN",
                            showPercentage: false
                          ),
                          a!richTextDisplayField(
                            value: a!richTextItem(text: "No tasks added")
                          )
                        ),
                        align: "START",
                        width: "NARROW_PLUS"
                      ),
                      a!gridColumn(
                        label: "",
                        value: a!richTextDisplayField(
                          value: a!richTextItem(
                            text: {
                              if(
                                fv!row['recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.fields.{e55f8999-2cdc-410a-bd9e-c3944016e92b}completedTasksCount'] <> 0,
                                {
                                  fv!row['recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.fields.{e55f8999-2cdc-410a-bd9e-c3944016e92b}completedTasksCount'],
                                  "/",
                                  fv!row['recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.fields.{f514c750-5a7d-4be9-a52e-499b0a266c0c}totalTasksCount']
                                },
                                "-"
                              )
                            }
                          )
                        ),
                        align: "START",
                        width: "ICON"
                      )
                    },
                    initialSorts: {
                      a!sortInfo(
                        field: 'recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.relationships.{60932b18-0069-495f-9562-2a4b416865af}nzcCasePriority.fields.{def34991-6b7e-4445-9015-d53fda7d3159}id',
                        ascending: false
                      ),
                      a!sortInfo(
                        field: 'recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.fields.{b5774e8b-a9d0-45c2-85c0-10fec364c27f}createdOn',
                        ascending: true
                      )
                    },
                    borderStyle: "LIGHT",
                    refreshAfter: "RECORD_ACTION",
                    userFilters: {
                      'recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.filters.{eb1a324e-3899-431c-a2b3-e1d698784bf4}Priority',
                      'recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.filters.{6e0eb179-4763-40d1-99c7-1bc9a85393cb}Status',
                      'recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.filters.{f01fed9b-5c1b-4396-95b4-b8bea973e3af}Plant',
                      'recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.filters.{561077ea-a164-4e1d-adfd-e8da868826a4}Completion Status'
                    },
                    showSearchBox: true,
                    showRefreshButton: true,
                    recordActions: {
                      a!recordActionItem(
                        action: 'recordType!{432051af-6600-4300-be7c-4ccc4886d2c8}NZC Case.actions.{368a6eb7-f045-4f57-9804-abc4ee6ee6b9}newCase'
                      )
                    }
                  )
                },
                height: "AUTO",
                style: "NONE",
                padding: "STANDARD",
                marginBelow: "STANDARD",
                showBorder: false,
                showShadow: true
              )
            )
          }
        )
      }
    )
  },
  backgroundColor: "TRANSPARENT"
)