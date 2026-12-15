const adminView = (()=>{
const { createElementVNode: _createElementVNode, resolveComponent: _resolveComponent, createVNode: _createVNode, openBlock: _openBlock, createBlock: _createBlock, createCommentVNode: _createCommentVNode, withCtx: _withCtx, createTextVNode: _createTextVNode, renderList: _renderList, Fragment: _Fragment, createElementBlock: _createElementBlock, toDisplayString: _toDisplayString, resolveDirective: _resolveDirective, withDirectives: _withDirectives } = Vue

const _hoisted_1 = { class: "row q-col-gutter-md" }
const _hoisted_2 = { class: "col-12 col-md-8 col-lg-7 q-gutter-y-md" }
const _hoisted_3 = { class: "row items-center no-wrap q-mb-md" }
const _hoisted_4 = { class: "col" }
const _hoisted_5 = { class: "col-auto" }
const _hoisted_6 = { key: 0 }
const _hoisted_7 = ["textContent"]
const _hoisted_8 = { key: 1 }
const _hoisted_9 = { class: "col-12 col-md-4 col-lg-5 q-gutter-y-md" }
const _hoisted_10 = { class: "row q-mt-lg" }
const _hoisted_11 = { key: 0 }
const _hoisted_12 = { key: 1 }

return function render(_ctx, _cache) {
  const _component_q_icon = _resolveComponent("q-icon")
  const _component_q_input = _resolveComponent("q-input")
  const _component_q_btn = _resolveComponent("q-btn")
  const _component_q_th = _resolveComponent("q-th")
  const _component_q_tr = _resolveComponent("q-tr")
  const _component_q_tooltip = _resolveComponent("q-tooltip")
  const _component_q_td = _resolveComponent("q-td")
  const _component_q_table = _resolveComponent("q-table")
  const _component_q_card_section = _resolveComponent("q-card-section")
  const _component_q_card = _resolveComponent("q-card")
  const _component_q_separator = _resolveComponent("q-separator")
  const _component_q_expansion_item = _resolveComponent("q-expansion-item")
  const _component_q_list = _resolveComponent("q-list")
  const _component_q_dialog = _resolveComponent("q-dialog")
  const _directive_close_popup = _resolveDirective("close-popup")

  return (_openBlock(), _createElementBlock("div", _hoisted_1, [
    _createElementVNode("div", _hoisted_2, [
      _cache[5] || (_cache[5] = _createElementVNode("div", { class: "q-mt-lg" }, [
        _createElementVNode("span", { class: "text-h5" }, "Pads")
      ], -1 /* CACHED */)),
      _createVNode(_component_q_card, {
        id: "padsCard",
        class: "q-mt-xs"
      }, {
        default: _withCtx(() => [
          _createVNode(_component_q_card_section, { class: "" }, {
            default: _withCtx(() => [
              _createElementVNode("div", _hoisted_3, [
                _createElementVNode("div", _hoisted_4, [
                  _createVNode(_component_q_input, {
                    label: "Search",
                    dense: "",
                    class: "q-pr-xl",
                    modelValue: _ctx.padsTable.search,
                    "onUpdate:modelValue": $event => ((_ctx.padsTable.search) = $event)
                  }, {
                    before: _withCtx(() => [
                      _createVNode(_component_q_icon, { name: "search" })
                    ]),
                    append: _withCtx(() => [
                      (_ctx.padsTable.search !== '')
                        ? (_openBlock(), _createBlock(_component_q_icon, {
                            key: 0,
                            name: "close",
                            onClick: $event => (_ctx.padsTable.search = ''),
                            class: "cursor-pointer"
                          }, null, 8 /* PROPS */, ["onClick"]))
                        : _createCommentVNode("v-if", true)
                    ]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
                ]),
                _createElementVNode("div", _hoisted_5, [
                  _createVNode(_component_q_btn, {
                    onClick: $event => (_ctx.showNewPadsForm()),
                    unelevated: "",
                    split: "",
                    color: "primary"
                  }, {
                    default: _withCtx(() => [...(_cache[0] || (_cache[0] = [
                      _createTextVNode(" New Pad ", -1 /* CACHED */)
                    ]))]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["onClick"]),
                  _createVNode(_component_q_btn, {
                    flat: "",
                    color: "grey",
                    icon: "file_download",
                    onClick: _ctx.exportPadsCSV
                  }, {
                    default: _withCtx(() => [...(_cache[1] || (_cache[1] = [
                      _createTextVNode("CSV", -1 /* CACHED */)
                    ]))]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["onClick"])
                ])
              ]),
              _createVNode(_component_q_table, {
                dense: "",
                flat: "",
                rows: _ctx.padsList,
                "row-key": "id",
                columns: _ctx.padsTable.columns,
                pagination: _ctx.padsTable.pagination,
                "onUpdate:pagination": $event => ((_ctx.padsTable.pagination) = $event),
                loading: _ctx.padsTable.loading,
                onRequest: _ctx.getPads
              }, {
                header: _withCtx((props) => [
                  _createVNode(_component_q_tr, { props: props }, {
                    default: _withCtx(() => [
                      _createVNode(_component_q_th, { "auto-width": "" }),
                      (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(props.cols, (col) => {
                        return (_openBlock(), _createBlock(_component_q_th, {
                          key: col.name,
                          props: props
                        }, {
                          default: _withCtx(() => [
                            _createTextVNode(_toDisplayString(col.label), 1 /* TEXT */)
                          ]),
                          _: 2 /* DYNAMIC */
                        }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["props"]))
                      }), 128 /* KEYED_FRAGMENT */))
                    ]),
                    _: 2 /* DYNAMIC */
                  }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["props"])
                ]),
                body: _withCtx((props) => [
                  _createVNode(_component_q_tr, { props: props }, {
                    default: _withCtx(() => [
                      _createVNode(_component_q_td, { "auto-width": "" }, {
                        default: _withCtx(() => [
                          _createVNode(_component_q_btn, {
                            flat: "",
                            dense: "",
                            size: "xs",
                            icon: "launch",
                            color: "primary",
                            onClick: $event => (_ctx.open('/ext/livepad/' + props.row.id)),
                            class: "q-mr-sm"
                          }, {
                            default: _withCtx(() => [
                              _createVNode(_component_q_tooltip, null, {
                                default: _withCtx(() => [...(_cache[2] || (_cache[2] = [
                                  _createTextVNode("Open public page", -1 /* CACHED */)
                                ]))]),
                                _: 1 /* STABLE */
                              })
                            ]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["onClick"]),
                          _createVNode(_component_q_btn, {
                            flat: "",
                            dense: "",
                            size: "xs",
                            onClick: $event => (_ctx.showEditPadsForm(props.row)),
                            icon: "edit",
                            color: "light-blue",
                            class: "q-mr-sm"
                          }, {
                            default: _withCtx(() => [
                              _createVNode(_component_q_tooltip, null, {
                                default: _withCtx(() => [...(_cache[3] || (_cache[3] = [
                                  _createTextVNode(" Edit ", -1 /* CACHED */)
                                ]))]),
                                _: 1 /* STABLE */
                              })
                            ]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["onClick"]),
                          _createVNode(_component_q_btn, {
                            flat: "",
                            dense: "",
                            size: "xs",
                            onClick: $event => (_ctx.deletePads(props.row.id)),
                            icon: "cancel",
                            color: "pink",
                            class: "q-mr-sm"
                          }, {
                            default: _withCtx(() => [
                              _createVNode(_component_q_tooltip, null, {
                                default: _withCtx(() => [...(_cache[4] || (_cache[4] = [
                                  _createTextVNode(" Delete ", -1 /* CACHED */)
                                ]))]),
                                _: 1 /* STABLE */
                              })
                            ]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["onClick"])
                        ]),
                        _: 2 /* DYNAMIC */
                      }, 1024 /* DYNAMIC_SLOTS */),
                      (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(props.cols, (col) => {
                        return (_openBlock(), _createBlock(_component_q_td, {
                          key: col.name,
                          props: props
                        }, {
                          default: _withCtx(() => [
                            (col.field == 'updated_at')
                              ? (_openBlock(), _createElementBlock("div", _hoisted_6, [
                                  _createElementVNode("span", {
                                    textContent: _toDisplayString(_ctx.dateFromNow(col.value))
                                  }, null, 8 /* PROPS */, _hoisted_7)
                                ]))
                              : (_openBlock(), _createElementBlock("div", _hoisted_8, _toDisplayString(col.value), 1 /* TEXT */))
                          ]),
                          _: 2 /* DYNAMIC */
                        }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["props"]))
                      }), 128 /* KEYED_FRAGMENT */))
                    ]),
                    _: 2 /* DYNAMIC */
                  }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["props"])
                ]),
                _: 1 /* STABLE */
              }, 8 /* PROPS */, ["rows", "columns", "pagination", "onUpdate:pagination", "loading", "onRequest"])
            ]),
            _: 1 /* STABLE */
          })
        ]),
        _: 1 /* STABLE */
      })
    ]),
    _createElementVNode("div", _hoisted_9, [
      _createVNode(_component_q_card, null, {
        default: _withCtx(() => [
          _createVNode(_component_q_card_section, null, {
            default: _withCtx(() => [...(_cache[6] || (_cache[6] = [
              _createElementVNode("h6", { class: "text-subtitle1 q-my-none" }, "LNbits LivePad", -1 /* CACHED */),
              _createElementVNode("p", null, "Collaborative pads", -1 /* CACHED */)
            ]))]),
            _: 1 /* STABLE */
          }),
          _createVNode(_component_q_card_section, { class: "q-pa-none" }, {
            default: _withCtx(() => [
              _createVNode(_component_q_separator),
              _createVNode(_component_q_list, null, {
                default: _withCtx(() => [
                  _createVNode(_component_q_expansion_item, {
                    group: "extras",
                    icon: "swap_vertical_circle",
                    label: "API info",
                    "content-inset-level": 0.5
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_q_card_section, null, {
                        default: _withCtx(() => [
                          _cache[7] || (_cache[7] = _createElementVNode("p", null, [
                            _createTextVNode(" Use your LNbits user session under "),
                            _createElementVNode("code", null, "/api/v1/ext/livepad"),
                            _createTextVNode(". ")
                          ], -1 /* CACHED */)),
                          _cache[8] || (_cache[8] = _createElementVNode("p", null, " POST /pads with a name. GET /pads/paginated lists your pads. GET, PUT or DELETE /pads/{id} reads, renames or deletes one. ", -1 /* CACHED */)),
                          _cache[9] || (_cache[9] = _createElementVNode("p", null, " Anyone with a pad link can edit the shared text. See the protocol in the README for public room and snapshot requests. ", -1 /* CACHED */)),
                          _createVNode(_component_q_btn, {
                            flat: "",
                            label: "Swagger API",
                            onClick: $event => (_ctx.open('/docs'))
                          }, null, 8 /* PROPS */, ["onClick"])
                        ]),
                        _: 1 /* STABLE */
                      })
                    ]),
                    _: 1 /* STABLE */
                  }),
                  _createVNode(_component_q_separator),
                  _createVNode(_component_q_expansion_item, {
                    group: "extras",
                    icon: "info",
                    label: "More info"
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_q_card_section, null, {
                        default: _withCtx(() => [
                          _cache[10] || (_cache[10] = _createElementVNode("p", null, " Open a pad and share its URL or QR code. Unlock to type. Only share the link with trusted editors. ", -1 /* CACHED */)),
                          _createVNode(_component_q_btn, {
                            flat: "",
                            "no-caps": "",
                            label: "Original ChaosPad project",
                            onClick: $event => (_ctx.open('https://github.com/lnbits/chaospad'))
                          }, null, 8 /* PROPS */, ["onClick"])
                        ]),
                        _: 1 /* STABLE */
                      })
                    ]),
                    _: 1 /* STABLE */
                  })
                ]),
                _: 1 /* STABLE */
              })
            ]),
            _: 1 /* STABLE */
          })
        ]),
        _: 1 /* STABLE */
      })
    ]),
    _createCommentVNode("/////////////////////////////////////////////////"),
    _createCommentVNode("//////////////FORM DIALOG////////////////////////"),
    _createCommentVNode("/////////////////////////////////////////////////"),
    _createVNode(_component_q_dialog, {
      modelValue: _ctx.padsFormDialog.show,
      "onUpdate:modelValue": $event => ((_ctx.padsFormDialog.show) = $event),
      position: "top"
    }, {
      default: _withCtx(() => [
        (_ctx.padsFormDialog.show)
          ? (_openBlock(), _createBlock(_component_q_card, {
              key: 0,
              class: "q-pa-lg q-pt-md lnbits__dialog-card q-col-gutter-md"
            }, {
              default: _withCtx(() => [
                _cache[12] || (_cache[12] = _createElementVNode("span", { class: "text-h5" }, "Pads", -1 /* CACHED */)),
                _createVNode(_component_q_input, {
                  filled: "",
                  dense: "",
                  modelValue: _ctx.padsFormDialog.data.name,
                  "onUpdate:modelValue": $event => ((_ctx.padsFormDialog.data.name) = $event),
                  modelModifiers: { trim: true },
                  label: "Pad name",
                  hint: " "
                }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
                _createElementVNode("div", _hoisted_10, [
                  _createVNode(_component_q_btn, {
                    onClick: _ctx.savePads,
                    unelevated: "",
                    color: "primary"
                  }, {
                    default: _withCtx(() => [
                      (_ctx.padsFormDialog.data.id)
                        ? (_openBlock(), _createElementBlock("span", _hoisted_11, "Update"))
                        : (_openBlock(), _createElementBlock("span", _hoisted_12, "Create"))
                    ]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["onClick"]),
                  _withDirectives((_openBlock(), _createBlock(_component_q_btn, {
                    flat: "",
                    color: "grey",
                    class: "q-ml-auto"
                  }, {
                    default: _withCtx(() => [...(_cache[11] || (_cache[11] = [
                      _createTextVNode("Cancel", -1 /* CACHED */)
                    ]))]),
                    _: 1 /* STABLE */
                  })), [
                    [_directive_close_popup]
                  ])
                ])
              ]),
              _: 1 /* STABLE */
            }))
          : _createCommentVNode("v-if", true)
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
  ]))
}
})()
const publicView = (()=>{
const { createElementVNode: _createElementVNode, toDisplayString: _toDisplayString, normalizeClass: _normalizeClass, resolveComponent: _resolveComponent, withCtx: _withCtx, createVNode: _createVNode, openBlock: _openBlock, createElementBlock: _createElementBlock, createCommentVNode: _createCommentVNode, createTextVNode: _createTextVNode, Fragment: _Fragment, renderList: _renderList, createBlock: _createBlock, resolveDirective: _resolveDirective, withDirectives: _withDirectives } = Vue

const _hoisted_1 = { class: "row q-col-gutter-md justify-center items-stretch window-height" }
const _hoisted_2 = { class: "col-12 col-md-6 q-gutter-y-md column justify-between full-height" }
const _hoisted_3 = { class: "pad-wrapper" }
const _hoisted_4 = ["value", "maxlength", "readonly", "onInput"]
const _hoisted_5 = { class: "pad-meta" }
const _hoisted_6 = ["textContent"]
const _hoisted_7 = ["textContent"]
const _hoisted_8 = ["textContent"]
const _hoisted_9 = { key: 0 }
const _hoisted_10 = ["textContent"]
const _hoisted_11 = { class: "teleprompter-heading" }
const _hoisted_12 = {
  class: "teleprompter-status",
  role: "status"
}
const _hoisted_13 = ["textContent"]
const _hoisted_14 = {
  key: 0,
  class: "teleprompter-status"
}
const _hoisted_15 = {
  ref: "teleprompterScript",
  class: "teleprompter-script"
}
const _hoisted_16 = ["textContent"]
const _hoisted_17 = ["textContent"]

return function render(_ctx, _cache) {
  const _component_q_tooltip = _resolveComponent("q-tooltip")
  const _component_q_btn = _resolveComponent("q-btn")
  const _component_q_card_section = _resolveComponent("q-card-section")
  const _component_q_card = _resolveComponent("q-card")
  const _component_qrcode_vue = _resolveComponent("qrcode-vue")
  const _component_q_dialog = _resolveComponent("q-dialog")
  const _component_q_item_label = _resolveComponent("q-item-label")
  const _component_q_item_section = _resolveComponent("q-item-section")
  const _component_q_icon = _resolveComponent("q-icon")
  const _component_q_item = _resolveComponent("q-item")
  const _component_q_list = _resolveComponent("q-list")
  const _component_q_btn_dropdown = _resolveComponent("q-btn-dropdown")
  const _directive_close_popup = _resolveDirective("close-popup")

  return (_openBlock(), _createElementBlock(_Fragment, null, [
    _createElementVNode("div", _hoisted_1, [
      _createElementVNode("div", _hoisted_2, [
        _createVNode(_component_q_card, { class: "full-height column no-wrap pad-card" }, {
          default: _withCtx(() => [
            _createVNode(_component_q_card_section, { class: "q-pa-none col" }, {
              default: _withCtx(() => [
                _createElementVNode("div", _hoisted_3, [
                  _createElementVNode("textarea", {
                    value: _ctx.padText,
                    class: "pad-textarea",
                    placeholder: "Type here...",
                    maxlength: _ctx.MAX_CHARS,
                    readonly: _ctx.toggleLock || !_ctx.ready,
                    onInput: _ctx.onLocalInput
                  }, null, 40 /* PROPS, NEED_HYDRATION */, _hoisted_4),
                  _createElementVNode("div", _hoisted_5, [
                    _createElementVNode("span", {
                      class: _normalizeClass(["save-status no-pointer", _ctx.saveStatus]),
                      textContent: _toDisplayString(_ctx.saveStatus)
                    }, null, 10 /* CLASS, PROPS */, _hoisted_6),
                    _createElementVNode("span", {
                      class: "char-counter no-pointer",
                      textContent: _toDisplayString(`${_ctx.MAX_CHARS - _ctx.padText.length} left`)
                    }, null, 8 /* PROPS */, _hoisted_7),
                    _createVNode(_component_q_btn, {
                      round: "",
                      flat: "",
                      dense: "",
                      color: "primary",
                      icon: _ctx.toggleLock ? 'lock' : 'lock_open',
                      onClick: $event => (_ctx.toggleLock = !_ctx.toggleLock)
                    }, {
                      default: _withCtx(() => [
                        _createVNode(_component_q_tooltip, null, {
                          default: _withCtx(() => [
                            _createElementVNode("span", {
                              textContent: _toDisplayString(_ctx.toggleLock ? 'Unlock editing' : 'Lock pad')
                            }, null, 8 /* PROPS */, _hoisted_8)
                          ]),
                          _: 1 /* STABLE */
                        })
                      ]),
                      _: 1 /* STABLE */
                    }, 8 /* PROPS */, ["icon", "onClick"]),
                    _createVNode(_component_q_btn, {
                      round: "",
                      flat: "",
                      dense: "",
                      color: "primary",
                      icon: _ctx.isSpeaking && !_ctx.isPaused ? 'pause' : 'play_arrow',
                      onClick: _ctx.toggleSpeech,
                      disable: !_ctx.speechSupported || !_ctx.padText.length
                    }, {
                      default: _withCtx(() => [
                        _createVNode(_component_q_tooltip, null, {
                          default: _withCtx(() => [
                            (!_ctx.speechSupported)
                              ? (_openBlock(), _createElementBlock("span", _hoisted_9, " Speech not supported in this browser "))
                              : (_openBlock(), _createElementBlock("span", {
                                  key: 1,
                                  textContent: _toDisplayString(_ctx.isSpeaking && !_ctx.isPaused ? 'Pause reading' : 'Read pad aloud')
                                }, null, 8 /* PROPS */, _hoisted_10))
                          ]),
                          _: 1 /* STABLE */
                        })
                      ]),
                      _: 1 /* STABLE */
                    }, 8 /* PROPS */, ["icon", "onClick", "disable"]),
                    _createVNode(_component_q_btn, {
                      round: "",
                      dense: "",
                      onClick: $event => (_ctx.urlShow = true),
                      flat: "",
                      color: "primary",
                      icon: "qr_code_2"
                    }, {
                      default: _withCtx(() => [
                        _createVNode(_component_q_tooltip, null, {
                          default: _withCtx(() => [...(_cache[0] || (_cache[0] = [
                            _createTextVNode("Show URL of the QR code", -1 /* CACHED */)
                          ]))]),
                          _: 1 /* STABLE */
                        })
                      ]),
                      _: 1 /* STABLE */
                    }, 8 /* PROPS */, ["onClick"]),
                    _createVNode(_component_q_btn, {
                      flat: "",
                      dense: "",
                      "no-caps": "",
                      color: "primary",
                      icon: "subject",
                      label: "Teleprompter",
                      disable: !_ctx.teleprompterConnected || !_ctx.padText.trim(),
                      onClick: $event => (_ctx.sendTeleprompter('open'))
                    }, null, 8 /* PROPS */, ["disable", "onClick"])
                  ])
                ])
              ]),
              _: 1 /* STABLE */
            })
          ]),
          _: 1 /* STABLE */
        })
      ])
    ]),
    _createVNode(_component_q_dialog, {
      modelValue: _ctx.urlShow,
      "onUpdate:modelValue": $event => ((_ctx.urlShow) = $event),
      position: "top"
    }, {
      default: _withCtx(() => [
        _createVNode(_component_q_card, { class: "bg-white q-pa-lg" }, {
          default: _withCtx(() => [
            _createVNode(_component_qrcode_vue, {
              value: _ctx.currentUrl,
              size: 256,
              level: "M"
            }, null, 8 /* PROPS */, ["value"])
          ]),
          _: 1 /* STABLE */
        })
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
    _createVNode(_component_q_dialog, {
      "model-value": _ctx.teleprompter.active,
      maximized: "",
      persistent: "",
      onShow: _ctx.startTeleprompterView,
      onHide: _ctx.stopTeleprompterView
    }, {
      default: _withCtx(() => [
        _createVNode(_component_q_card, {
          class: _normalizeClass(["teleprompter-screen", {
      'teleprompter-screen--mobile': _ctx.teleprompterMobile,
      'teleprompter-screen--controls-hidden': _ctx.teleprompterMobile && !_ctx.teleprompterControlsVisible
    }]),
          onPointerdownCapture: _ctx.revealTeleprompterControls,
          onKeydownCapture: _ctx.revealTeleprompterControls
        }, {
          default: _withCtx(() => [
            _createElementVNode("div", _hoisted_11, [
              _cache[2] || (_cache[2] = _createElementVNode("span", null, "Teleprompter", -1 /* CACHED */)),
              _createElementVNode("span", _hoisted_12, [
                (!_ctx.teleprompterConnected)
                  ? (_openBlock(), _createElementBlock(_Fragment, { key: 0 }, [
                      _createTextVNode("Reconnecting…")
                    ], 64 /* STABLE_FRAGMENT */))
                  : (_ctx.teleprompterEnded)
                    ? (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
                        _createTextVNode("End of script")
                      ], 64 /* STABLE_FRAGMENT */))
                    : (_openBlock(), _createElementBlock(_Fragment, { key: 2 }, [
                        _createElementVNode("span", {
                          textContent: _toDisplayString(_ctx.teleprompter.running ? 'Playing' : 'Paused')
                        }, null, 8 /* PROPS */, _hoisted_13),
                        _cache[1] || (_cache[1] = _createTextVNode(" · Controls shared across devices ", -1 /* CACHED */))
                      ], 64 /* STABLE_FRAGMENT */))
              ]),
              (_ctx.teleprompterMobile)
                ? (_openBlock(), _createElementBlock("span", _hoisted_14, " Tap the script to show controls "))
                : _createCommentVNode("v-if", true)
            ]),
            _createElementVNode("div", {
              ref: "teleprompterViewport",
              class: _normalizeClass(["teleprompter-viewport", `teleprompter-viewport--${_ctx.teleprompterMirror}`]),
              tabindex: "0",
              role: "region",
              "aria-label": "Teleprompter script"
            }, [
              _createElementVNode("div", _hoisted_15, [
                (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.teleprompterWords, (word, index) => {
                  return (_openBlock(), _createElementBlock("span", {
                    key: index,
                    textContent: _toDisplayString(word)
                  }, null, 8 /* PROPS */, _hoisted_16))
                }), 128 /* KEYED_FRAGMENT */))
              ], 512 /* NEED_PATCH */)
            ], 2 /* CLASS */),
            _createElementVNode("div", {
              ref: "teleprompterControls",
              class: _normalizeClass(["teleprompter-controls", {'teleprompter-controls--compact': _ctx.teleprompterCompactControls}])
            }, [
              _createVNode(_component_q_btn, {
                outline: "",
                "no-caps": "",
                icon: "remove",
                label: "Slower",
                "aria-label": "Slower",
                title: "Slower",
                disable: !_ctx.teleprompterConnected || _ctx.teleprompter.speed <= 40,
                onClick: $event => (_ctx.sendTeleprompter('slower'))
              }, null, 8 /* PROPS */, ["disable", "onClick"]),
              _createElementVNode("span", {
                class: "teleprompter-speed",
                textContent: _toDisplayString(`${_ctx.teleprompter.speed} wpm`)
              }, null, 8 /* PROPS */, _hoisted_17),
              _createVNode(_component_q_btn, {
                outline: "",
                "no-caps": "",
                icon: "add",
                label: "Faster",
                "aria-label": "Faster",
                title: "Faster",
                disable: !_ctx.teleprompterConnected || _ctx.teleprompter.speed >= 300,
                onClick: $event => (_ctx.sendTeleprompter('faster'))
              }, null, 8 /* PROPS */, ["disable", "onClick"]),
              _createVNode(_component_q_btn, {
                unelevated: "",
                "no-caps": "",
                color: "white",
                "text-color": "black",
                icon: _ctx.teleprompterPlaying ? 'pause' : 'play_arrow',
                label: _ctx.teleprompterEnded ? 'Replay' : _ctx.teleprompterPlaying ? 'Pause' : 'Play',
                "aria-label": _ctx.teleprompterEnded ? 'Replay' : _ctx.teleprompterPlaying ? 'Pause' : 'Play',
                title: _ctx.teleprompterEnded ? 'Replay' : _ctx.teleprompterPlaying ? 'Pause' : 'Play',
                disable: !_ctx.teleprompterConnected || !_ctx.teleprompterWords.length,
                onClick: _ctx.toggleTeleprompter
              }, null, 8 /* PROPS */, ["icon", "label", "aria-label", "title", "disable", "onClick"]),
              _createVNode(_component_q_btn, {
                flat: "",
                "no-caps": "",
                icon: "replay",
                label: "Restart",
                "aria-label": "Restart",
                disable: !_ctx.teleprompterConnected || !_ctx.teleprompterWords.length,
                onClick: $event => (_ctx.sendTeleprompter('restart'))
              }, {
                default: _withCtx(() => [
                  _createVNode(_component_q_tooltip, null, {
                    default: _withCtx(() => [...(_cache[3] || (_cache[3] = [
                      _createTextVNode("Restart playback from the beginning on all screens", -1 /* CACHED */)
                    ]))]),
                    _: 1 /* STABLE */
                  })
                ]),
                _: 1 /* STABLE */
              }, 8 /* PROPS */, ["disable", "onClick"]),
              _createVNode(_component_q_btn_dropdown, {
                modelValue: _ctx.teleprompterMirrorMenuOpen,
                "onUpdate:modelValue": $event => ((_ctx.teleprompterMirrorMenuOpen) = $event),
                outline: _ctx.teleprompterMirror === 'off',
                unelevated: _ctx.teleprompterMirror !== 'off',
                "no-caps": "",
                color: "white",
                "text-color": _ctx.teleprompterMirror !== 'off' ? 'black' : 'white',
                icon: "flip",
                label: `Mirror: ${_ctx.teleprompterMirror}`,
                "toggle-aria-label": `Mirror: ${_ctx.teleprompterMirror}`,
                title: `Mirror: ${_ctx.teleprompterMirror}`
              }, {
                default: _withCtx(() => [
                  _createVNode(_component_q_list, {
                    class: "bg-black text-white",
                    role: "menu",
                    "aria-label": "Mirror this screen"
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_q_item_label, {
                        header: "",
                        class: "text-grey-4"
                      }, {
                        default: _withCtx(() => [...(_cache[4] || (_cache[4] = [
                          _createTextVNode("This screen only", -1 /* CACHED */)
                        ]))]),
                        _: 1 /* STABLE */
                      }),
                      (_openBlock(), _createElementBlock(_Fragment, null, _renderList([
              {value: 'off', label: 'Off', description: 'Read the screen directly'},
              {value: 'horizontal', label: 'Horizontal', description: 'Flip left and right'},
              {value: 'vertical', label: 'Vertical', description: 'Flip top and bottom'}
            ], (mode) => {
                        return _withDirectives((_openBlock(), _createBlock(_component_q_item, {
                          key: mode.value,
                          clickable: "",
                          role: "menuitemradio",
                          "aria-checked": _ctx.teleprompterMirror === mode.value,
                          onClick: $event => (_ctx.teleprompterMirror = mode.value)
                        }, {
                          default: _withCtx(() => [
                            _createVNode(_component_q_item_section, null, {
                              default: _withCtx(() => [
                                _createVNode(_component_q_item_label, {
                                  textContent: _toDisplayString(mode.label)
                                }, null, 8 /* PROPS */, ["textContent"]),
                                _createVNode(_component_q_item_label, {
                                  caption: "",
                                  class: "text-grey-4",
                                  textContent: _toDisplayString(mode.description)
                                }, null, 8 /* PROPS */, ["textContent"])
                              ]),
                              _: 2 /* DYNAMIC */
                            }, 1024 /* DYNAMIC_SLOTS */),
                            _createVNode(_component_q_item_section, { side: "" }, {
                              default: _withCtx(() => [
                                (_ctx.teleprompterMirror === mode.value)
                                  ? (_openBlock(), _createBlock(_component_q_icon, {
                                      key: 0,
                                      name: "check",
                                      color: "white"
                                    }))
                                  : _createCommentVNode("v-if", true)
                              ]),
                              _: 2 /* DYNAMIC */
                            }, 1024 /* DYNAMIC_SLOTS */)
                          ]),
                          _: 2 /* DYNAMIC */
                        }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["aria-checked", "onClick"])), [
                          [_directive_close_popup]
                        ])
                      }), 64 /* STABLE_FRAGMENT */))
                    ]),
                    _: 1 /* STABLE */
                  })
                ]),
                _: 1 /* STABLE */
              }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "outline", "unelevated", "text-color", "label", "toggle-aria-label", "title"]),
              _createElementVNode("span", null, [
                _createVNode(_component_q_btn, {
                  flat: "",
                  "no-caps": "",
                  icon: _ctx.$q.fullscreen.isActive ? 'fullscreen_exit' : 'fullscreen',
                  label: _ctx.$q.fullscreen.isActive ? 'Exit fullscreen' : 'Fullscreen',
                  "aria-label": _ctx.$q.fullscreen.isActive ? 'Exit fullscreen' : 'Fullscreen',
                  title: _ctx.$q.fullscreen.isActive ? 'Exit fullscreen' : 'Fullscreen',
                  disable: !_ctx.teleprompterFullscreenAvailable,
                  onClick: _ctx.toggleTeleprompterFullscreen
                }, null, 8 /* PROPS */, ["icon", "label", "aria-label", "title", "disable", "onClick"]),
                (!_ctx.teleprompterFullscreenAvailable)
                  ? (_openBlock(), _createBlock(_component_q_tooltip, { key: 0 }, {
                      default: _withCtx(() => [...(_cache[5] || (_cache[5] = [
                        _createTextVNode(" Fullscreen is not supported in this browser ", -1 /* CACHED */)
                      ]))]),
                      _: 1 /* STABLE */
                    }))
                  : _createCommentVNode("v-if", true)
              ]),
              _createVNode(_component_q_btn, {
                flat: "",
                "no-caps": "",
                icon: "close",
                label: "Cancel",
                "aria-label": "Cancel",
                onClick: _ctx.cancelTeleprompter
              }, {
                default: _withCtx(() => [
                  _createVNode(_component_q_tooltip, null, {
                    default: _withCtx(() => [...(_cache[6] || (_cache[6] = [
                      _createTextVNode("End the teleprompter on all connected screens", -1 /* CACHED */)
                    ]))]),
                    _: 1 /* STABLE */
                  })
                ]),
                _: 1 /* STABLE */
              }, 8 /* PROPS */, ["onClick"])
            ], 2 /* CLASS */)
          ]),
          _: 1 /* STABLE */
        }, 8 /* PROPS */, ["class", "onPointerdownCapture", "onKeydownCapture"])
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["model-value", "onShow", "onHide"])
  ], 64 /* STABLE_FRAGMENT */))
}
})()
const speech = {
  methods: {
    initSpeech() {
      if (typeof window === 'undefined') return
      if (!('speechSynthesis' in window)) return
      this.speechSupported = true
    },

    chunkText(text) {
      const maxLen = 200
      const chunks = []
      const sentences = text.split('.')

      for (let sentence of sentences) {
        sentence = sentence.trim()
        if (!sentence) continue

        let para = sentence + '.'

        while (para.length > maxLen) {
          let idx = para.lastIndexOf(' ', maxLen)
          if (idx <= 0) idx = maxLen
          chunks.push(para.slice(0, idx))
          para = para.slice(idx).trim()
        }
        if (para.length) chunks.push(para)
      }
      return chunks
    },

    startSpeech() {
      if (!this.speechSupported || !this.padText || !this.padText.trim()) return

      const synth = window.speechSynthesis
      if (!synth) return

      synth.cancel()
      this.isSpeaking = false
      this.isPaused = false
      this.currentUtterance = null

      const text = this.padText.trim()
      const chunks = this.chunkText(text)
      if (!chunks.length) return

      const voices = synth.getVoices() || []
      let voice = voices.find(
        v => v.lang && v.lang.toLowerCase().startsWith('en-gb')
      )
      if (!voice)
        voice = voices.find(
          v => v.lang && v.lang.toLowerCase().startsWith('en')
        )

      this.isSpeaking = true
      this.isPaused = false

      let idx = 0

      const speakNext = () => {
        if (!this.isSpeaking || this.isPaused) return

        const utter = new SpeechSynthesisUtterance(chunks[idx])

        if (voice) {
          utter.voice = voice
          if (voice.lang) utter.lang = voice.lang
        } else {
          utter.lang = 'en-GB'
        }

        utter.onend = () => {
          if (!this.isSpeaking || this.isPaused) return

          idx++
          if (idx < chunks.length) {
            speakNext()
          } else {
            this.isSpeaking = false
            this.currentUtterance = null
          }
        }

        utter.onerror = () => {
          this.isSpeaking = false
          this.currentUtterance = null
        }

        this.currentUtterance = utter
        synth.speak(utter)
      }

      speakNext()
    },

    hardStopSpeech() {
      if (!this.speechSupported) return
      const synth = window.speechSynthesis
      if (!synth) return
      synth.cancel()
      this.isSpeaking = false
      this.isPaused = false
      this.currentUtterance = null
    },

    toggleSpeech() {
      if (!this.speechSupported || !this.padText) return
      const synth = window.speechSynthesis
      if (!synth) return

      // If currently speaking (not paused) → PAUSE (actually stop playback)
      if (this.isSpeaking && !this.isPaused) {
        // We *could* call synth.pause(), but Firefox can misbehave with resume,
        // so just hard-stop here and treat next click as "start again".
        this.hardStopSpeech()
        this.isPaused = true // just for icon/label logic
        return
      }

      // If we were "paused" (after user hit pause) → start again from the top
      if (this.isSpeaking && this.isPaused) {
        // Ensure any leftover speech queue is cleared
        this.hardStopSpeech()
        this.isPaused = false
        this.startSpeech()
        return
      }

      // Not speaking at all → start fresh
      this.startSpeech()
    }
  }
}
const {request, call, followTheme, connect} = livepadBridge
function error(e) {
  Quasar.Notify.create({
    type: 'negative',
    message: e.message || 'LivePad request failed'
  })
}
const admin = {
  render: adminView,
  data: function () {
    return {
      padsFormDialog: {
        show: false,
        data: {
          name: null
        }
      },
      padsList: [],
      padsTable: {
        search: '',
        loading: false,
        columns: [
          {
            name: 'name',
            align: 'left',
            label: 'Pad name',
            field: 'name',
            sortable: true
          },
          {
            name: 'content',
            align: 'left',
            label: 'content',
            field: 'content',
            sortable: true
          },
          {
            name: 'updated_at',
            align: 'left',
            label: 'Updated At',
            field: 'updated_at',
            sortable: true
          },
          {name: 'id', align: 'left', label: 'ID', field: 'id', sortable: true}
        ],
        pagination: {
          sortBy: 'updated_at',
          rowsPerPage: 10,
          page: 1,
          descending: true,
          rowsNumber: 10
        }
      }
    }
  },
  watch: {
    'padsTable.search'() {
      this.getPads({pagination: {page: 1}})
    }
  },
  created() {
    this.getPads()
  },
  methods: {
    open(url) {
      return request({action: 'navigation.open_new_tab', url})
    },
    showNewPadsForm() {
      this.padsFormDialog = {show: true, data: {name: ''}}
    },
    showEditPadsForm(data) {
      this.padsFormDialog = {show: true, data: {...data}}
    },
    async savePads() {
      if (this.saving) return
      this.saving = true
      const {id, name} = this.padsFormDialog.data
      try {
        await call(id ? '/pads/' + id : '/pads', id ? 'PUT' : 'POST', {name})
        this.padsFormDialog.show = false
        await this.getPads()
      } catch (e) {
        error(e)
      } finally {
        this.saving = false
      }
    },
    async getPads({pagination = {}} = {}) {
      const table = this.padsTable
      const current = (this.current = crypto.randomUUID())
      const next = {...table.pagination, ...pagination}
      const params = new URLSearchParams({
        search: table.search,
        sortby: next.sortBy || 'updated_at',
        direction: next.descending ? 'desc' : 'asc',
        limit: next.rowsPerPage,
        offset: (next.page - 1) * next.rowsPerPage
      })
      table.loading = true
      try {
        const result = await call('/pads/paginated?' + params)
        if (this.current !== current) return
        this.padsList = result.data
        table.pagination = {...next, rowsNumber: result.total}
      } catch (e) {
        error(e)
      } finally {
        if (this.current === current) table.loading = false
      }
    },
    deletePads(id) {
      this.$q
        .dialog({
          message: 'Are you sure you want to delete this pad?',
          cancel: true
        })
        .onOk(async () => {
          await call('/pads/' + id, 'DELETE')
          await this.getPads()
        })
    },
    exportPadsCSV() {
      const cols = this.padsTable.columns
      return request({
        action: 'ui.download_csv',
        filename: 'pads_' + new Date().toISOString().slice(0, 10) + '.csv',
        columns: cols.map(c => c.label),
        rows: this.padsList.map(row => cols.map(c => row[c.field] ?? ''))
      })
    },
    dateFromNow(date) {
      const elapsed = (Date.now() - Date.parse(date)) / 1000
      if (elapsed < 45) return 'a few seconds ago'
      for (const [unit, seconds] of [
        ['year', 31536000],
        ['month', 2592000],
        ['day', 86400],
        ['hour', 3600],
        ['minute', 60]
      ]) {
        if (elapsed >= seconds || seconds === 60)
          return new Intl.RelativeTimeFormat('en').format(
            -Math.round(elapsed / seconds),
            unit
          )
      }
    }
  }
}

function editor(id) {
  const doc = LivePad.pad()
  const path = '/' + encodeURIComponent(id)
  const room = body => call('/room' + path, 'POST', body)
  let session = '',
    ack = 0,
    sequence = -1,
    revision = -1
  let edits = 0,
    saved = 0,
    queue = Promise.resolve()
  let heartbeat,
    flush,
    refresh,
    channel,
    subscriptionId,
    subscribedAt = 0
  let lastError = '',
    stopped = false
  return {
    mixins: [speech, window.livepadTeleprompter],
    render: publicView,
    data() {
      return {
        ready: false,
        saveStatus: 'loading',
        padText: '',
        MAX_CHARS: 20000,
        toggleLock: true,
        urlShow: false,
        currentUrl: new URL('/ext/livepad' + path, window.location.href).href,
        isSpeaking: false,
        isPaused: false,
        speechSupported: false,
        currentUtterance: null
      }
    },
    methods: {
      async apply(state) {
        session = state.session
        ack = state.ack
        sequence = state.sequence
        if (revision !== state.revision) {
          const snapshot = await call('/snapshot' + path)
          doc.update(snapshot.update_blob)
          this.padText = doc.value()
          revision = snapshot.revision
        }
        this.receiveTeleprompter(
          new TextEncoder().encode(JSON.stringify(state.teleprompter))
        )
        this.ready = true
        this.saveStatus = edits === saved ? 'saved' : 'unsaved'
        lastError = ''
        // The parent closes subscriptions when the socket closes. Reestablish
        // periodically as clean disconnects don't always issue an error event.
        if (channel !== state.channel || Date.now() - subscribedAt > 60000) {
          if (subscriptionId)
            await request({action: 'websocket.unsubscribe', subscriptionId})
          subscriptionId = crypto.randomUUID()
          channel = state.channel
          await request({
            action: 'websocket.subscribe',
            itemId: channel,
            subscriptionId
          })
          subscribedAt = Date.now()
        }
      },
      sendFrame(frame, final = false) {
        // Serialize joins, merges and commands. An uncertain result requires a
        // new handshake and the server's acknowledgement before any next write.
        queue = queue
          .then(async () => {
            if (stopped) return
            if (!this.teleprompterConnected)
              await this.apply(await room({action: 'join', session}))
            const dirty = edits
            if (dirty !== saved) {
              const [route, body] = LivePad.translate(
                doc.frame(),
                session,
                ack + 1,
                final
              )
              const state = await call('/' + route + path, 'POST', body)
              if (state.ack !== ack + 1)
                throw new Error('Update was not acknowledged.')
              saved = dirty
              await this.apply(state)
            }
            if (frame) {
              const [, body] = LivePad.translate(frame, session, ack + 1)
              await this.apply(await room(body))
            }
          })
          .catch(e => {
            this.disconnectTeleprompter()
            this.saveStatus = edits === saved ? 'reconnecting' : 'unsaved'
            if (lastError !== e.message) error(e)
            lastError = e.message
          })
        return queue
      },
      onLocalInput(event) {
        const value = event.target.value
        if (value.length > this.MAX_CHARS || !this.ready || this.toggleLock) {
          event.target.value = this.padText
          return
        }
        doc.replace(value)
        this.padText = value
        this.saveStatus = 'unsaved'
        edits++
        clearTimeout(flush)
        flush = setTimeout(() => this.sendFrame(), 100)
      },
      receiveHint({data}) {
        if (
          data?.type !== 'lnbits-extension:event' ||
          data.subscriptionId !== subscriptionId
        )
          return
        if (data.event === 'websocket.error') subscribedAt = 0
        // Peers can publish to the channel. Never accept peer state or a
        // cursor from it. Re-read from the authority, with a bounded rate.
        if (
          data.event === 'websocket.message' &&
          Number.isSafeInteger(data.data?.sequence) &&
          data.data.sequence > sequence &&
          !refresh
        ) {
          refresh = setTimeout(() => {
            this.sendFrame(Uint8Array.of(2)).finally(() => {
              refresh = null
            })
          }, 120)
        }
      },
      visibility() {
        if (document.hidden && edits !== saved) this.sendFrame(null, true)
      },
      close() {
        stopped = true
        clearInterval(heartbeat)
        clearTimeout(flush)
        clearTimeout(refresh)
        this.hardStopSpeech()
        // A closing iframe cannot guarantee delivery through its parent.
        // Expire disconnected sessions on the server instead of sending a
        // request which may be cut off partway through its body.
      }
    },
    async mounted() {
      this.initSpeech()
      const port = await connect()
      port.addEventListener('message', this.receiveHint)
      window.addEventListener('pagehide', this.close)
      window.addEventListener('pageshow', event => {
        if (event.persisted && stopped) {
          stopped = false
          subscribedAt = 0
          this.disconnectTeleprompter()
          this.sendFrame()
          heartbeat = setInterval(() => this.sendFrame(Uint8Array.of(2)), 5000)
        }
      })
      window.addEventListener('beforeunload', event => {
        if (edits !== saved) {
          event.preventDefault()
          event.returnValue = true
        }
      })
      document.addEventListener('visibilitychange', this.visibility)
      await this.sendFrame()
      heartbeat = setInterval(() => this.sendFrame(Uint8Array.of(2)), 5000)
    }
  }
}
async function start() {
  const context = await request({action: 'context'})
  const view = context.public ? editor(context.routeParams.pads_id) : admin
  document
    .querySelector('#livepad')
    .classList.add(context.public ? 'public' : 'admin')
  const app = Vue.createApp(view)
  app.use(Quasar, {
    plugins: {
      Notify: Quasar.Notify,
      Dialog: Quasar.Dialog,
      AppFullscreen: Quasar.AppFullscreen
    }
  })
  app.component('qrcode-vue', QrcodeVue.default)
  app.config.errorHandler = error
  await followTheme()
  app.mount('#livepad')
}
start().catch(e => {
  document.querySelector('#livepad').textContent = e.message
})
