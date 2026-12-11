a!headerContentLayout(
  contents: {
    a!columnsLayout(
      columns: {
        a!columnLayout(
          showWhen: a!isPageWidth({ "DESKTOP", "DESKTOP_WIDE" }),
          contents: {}
        ),
        a!columnLayout(
          width: "WIDE_PLUS",
          contents: {
            a!sectionLayout(
              label: "Details",
              labelSize: "MEDIUM",
              labelColor: "STANDARD",
              contents: {
                a!cardLayout(
                  contents: {
                    a!columnsLayout(
                      columns: {
                        a!columnLayout(
                          contents: {
                            a!richTextDisplayField(
                              label: 'recordType!{1475abc4-6bec-4d8f-bdb5-d4ef7edee90f}CSA Lead.fields.{f74cfd4a-5541-4c03-9319-744d4a3a56ff}lastName.properties.{displayName}displayName',
                              value: {
                                a!defaultValue(
                                  ri!lead['recordType!{1475abc4-6bec-4d8f-bdb5-d4ef7edee90f}CSA Lead.fields.{f74cfd4a-5541-4c03-9319-744d4a3a56ff}lastName'],
                                  "–"
                                )
                              }
                            )
                          }
                        ),
                        a!columnLayout(
                          contents: {
                            a!richTextDisplayField(
                              label: 'recordType!{1475abc4-6bec-4d8f-bdb5-d4ef7edee90f}CSA Lead.fields.{61caa0f2-97d1-47c5-88ac-e4accb145669}score.properties.{displayName}displayName',
                              value: {
                                a!defaultValue(
                                  ri!lead['recordType!{1475abc4-6bec-4d8f-bdb5-d4ef7edee90f}CSA Lead.fields.{61caa0f2-97d1-47c5-88ac-e4accb145669}score'],
                                  "–"
                                )
                              }
                            )
                          }
                        )
                      }
                    ),
                    a!columnsLayout(
                      columns: {
                        a!columnLayout(
                          contents: {
                            a!richTextDisplayField(
                              label: 'recordType!{1475abc4-6bec-4d8f-bdb5-d4ef7edee90f}CSA Lead.fields.{5fc66140-53e6-4345-b0de-3e2c6fad5a18}firstName.properties.{displayName}displayName',
                              value: {
                                a!defaultValue(
                                  ri!lead['recordType!{1475abc4-6bec-4d8f-bdb5-d4ef7edee90f}CSA Lead.fields.{5fc66140-53e6-4345-b0de-3e2c6fad5a18}firstName'],
                                  "–"
                                )
                              }
                            )
                          }
                        ),
                        a!columnLayout(
                          contents: {
                            a!richTextDisplayField(
                              label: 'recordType!{1475abc4-6bec-4d8f-bdb5-d4ef7edee90f}CSA Lead.fields.{e0aa1fa8-2382-4696-a788-d9462535da08}company.properties.{displayName}displayName',
                              value: {
                                a!defaultValue(
                                  ri!lead['recordType!{1475abc4-6bec-4d8f-bdb5-d4ef7edee90f}CSA Lead.fields.{e0aa1fa8-2382-4696-a788-d9462535da08}company'],
                                  "–"
                                )
                              }
                            )
                          }
                        )
                      },
                      marginAbove: "STANDARD"
                    ),
                    a!columnsLayout(
                      columns: {
                        a!columnLayout(
                          contents: {
                            a!richTextDisplayField(
                              label: 'recordType!{1475abc4-6bec-4d8f-bdb5-d4ef7edee90f}CSA Lead.fields.{c4409598-8957-45b8-b646-c557a8681b2c}email.properties.{displayName}displayName',
                              value: {
                                a!defaultValue(
                                  ri!lead['recordType!{1475abc4-6bec-4d8f-bdb5-d4ef7edee90f}CSA Lead.fields.{c4409598-8957-45b8-b646-c557a8681b2c}email'],
                                  "–"
                                )
                              }
                            )
                          }
                        ),
                        a!columnLayout(
                          contents: {
                            a!richTextDisplayField(
                              label: 'recordType!{1475abc4-6bec-4d8f-bdb5-d4ef7edee90f}CSA Lead.fields.{05583795-ceb2-4710-8d53-411b90c81a0e}leadStatusId.properties.{displayName}displayName',
                              value: {
                                a!defaultValue(
                                  ri!lead['recordType!{1475abc4-6bec-4d8f-bdb5-d4ef7edee90f}CSA Lead.relationships.{117899cf-1043-4b5c-97ed-898641a8a0e1}refLeadStatus.fields.{0af76f97-b798-453d-9625-df3af4796ad2}value'],
                                  "–"
                                )
                              }
                            )
                          }
                        )
                      },
                      marginAbove: "STANDARD"
                    )
                  },
                  shape: "SEMI_ROUNDED",
                  padding: "STANDARD"
                )
              },
              marginBelow: "MORE"
            ),
            a!sectionLayout(
              label: "Activity",
              labelSize: "MEDIUM",
              labelColor: "STANDARD",
              contents: {
                a!cardLayout(
                  contents: {
                    a!gridField(
                      label: "Activity",
                      labelPosition: "COLLAPSED",
                      data: a!recordData(
                        recordType: 'recordType!{925ada01-8d65-4db2-adb0-5f2b585653d5}CSA Activity',
                        filters: a!queryLogicalExpression(
                          operator: "AND",
                          filters: {
                            a!queryFilter(
                              field: 'recordType!{925ada01-8d65-4db2-adb0-5f2b585653d5}CSA Activity.fields.{41aec9b5-b40b-42d9-9819-59d37d93860b}leadId',
                              operator: "=",
                              value: ri!lead['recordType!{1475abc4-6bec-4d8f-bdb5-d4ef7edee90f}CSA Lead.fields.{c068bce7-2666-4dcf-97bc-91ffd6fea4d8}leadId']
                            )
                          },
                          ignoreFiltersWithEmptyValues: true
                        )
                      ),
                      columns: {
                        a!gridColumn(
                          label: "Subject",
                          sortField:  'recordType!{925ada01-8d65-4db2-adb0-5f2b585653d5}CSA Activity.fields.{260e7aae-5853-4b1d-9c29-bb3ca5ae0c93}subject',
                          value: a!linkField(
                            links: {
                              a!recordLink(
                                label: fv!row['recordType!{925ada01-8d65-4db2-adb0-5f2b585653d5}CSA Activity.fields.{260e7aae-5853-4b1d-9c29-bb3ca5ae0c93}subject'],
                                recordType: 'recordType!{925ada01-8d65-4db2-adb0-5f2b585653d5}CSA Activity',
                                identifier: fv!identifier
                              )
                            }
                          )
                        ),
                        a!gridColumn(
                          label: "Assigned To",
                          sortField:  'recordType!{925ada01-8d65-4db2-adb0-5f2b585653d5}CSA Activity.fields.{fd5dbf1b-c7c6-45df-b1dd-f833c1f4ed39}assignedTo',
                          value: fv!row['recordType!{925ada01-8d65-4db2-adb0-5f2b585653d5}CSA Activity.fields.{fd5dbf1b-c7c6-45df-b1dd-f833c1f4ed39}assignedTo']
                        ),
                        a!gridColumn(
                          label: "Status",
                          sortField:  'recordType!{925ada01-8d65-4db2-adb0-5f2b585653d5}CSA Activity.fields.{4c9d3404-df35-4a3a-97f4-7c2e4a9e78f7}status',
                          value: fv!row['recordType!{925ada01-8d65-4db2-adb0-5f2b585653d5}CSA Activity.fields.{4c9d3404-df35-4a3a-97f4-7c2e4a9e78f7}status']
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
                  padding: "STANDARD"
                )
              },
              marginBelow: "MORE"
            )
          }
        ),
        a!columnLayout(
          showWhen: a!isPageWidth({ "DESKTOP", "DESKTOP_WIDE" }),
          contents: {}
        )
      },
      marginAbove: if(
        a!isNativeMobile(),
        "NONE",
        if(
          a!isPageWidth({ "DESKTOP", "DESKTOP_WIDE" }),
          "MORE",
          "STANDARD"
        )
      ),
      spacing: "SPARSE",
      stackWhen: {
        "TABLET_PORTRAIT",
        "PHONE"
      }
    )
  },
  backgroundColor: "#fbfbfb"
)