# Motion and keyboard controls

[简体中文](motion.md) · [Skill guide](guide.en.md) · [Component reference](components.en.md)

## Choose feedback that explains the change

| Interaction                 | Components                                | State and alternatives                                                                                                                                 |
| --------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Pointer feedback            | MagneticButton, TiltCard, Dock            | Keep important content visible, tap targets available and keyboard focus distinct.                                                                     |
| Reveal another side or item | FlipCard, CardStack                       | Check what screen readers announce after a flip. Keep links, fields and buttons outside the faces. Provide arrows and keyboard navigation for a stack. |
| Like or update a count      | Reaction, RollingNumber                   | Keep the user's reaction and count together. Roll back a failed update and announce the result once.                                                   |
| Compare, seek or adjust     | ImageCompare, Waveform, Dial, RangeSlider | Support arrows, Home and End alongside dragging. Name the lower and upper limits separately. Include units in `formatValue` for waveforms and dials.   |
| Linked charts               | ActivityRings, Heatmap, TrendChart        | Share the date or record ID and derive each chart's index. Add text labels, units and an empty state.                                                  |
| Edit in steps               | Sheet, Steps, ActionMenu                  | Esc dismisses the innermost layer. Return focus on close. Include an explicit save or finish action.                                                   |
| Reveal a heading            | TextReveal                                | Keep it short. Display long copy, errors and important amounts immediately.                                                                            |

## Interaction patterns in 0.5.0

- **Objects and layers.** Omit `seconds` for a live AnalogClock or pass seconds since midnight for a fixed preview. Arrow keys skip disabled choices in MaterialPicker and CardFan. Keep ExplodedView layers decorative, put interactive controls outside and expose the separation as text. Check focus returns to the trigger when MorphPanel closes.
- **Paper and ink.** Keep an Envelope preview static and edit the message in a separate form. Share the InkStamp state with the preview. In SignaturePad, Space or Enter starts and finishes a stroke. Arrows move the pen, Shift increases the step and Escape cancels the pending stroke. Export only completed strokes.
- **Weather and time.** Link Sky and SunPath with a decimal hour as in [DaylightPanel](DaylightPanel.tsx). Provide labels and units for WindRose sectors. RangeBrush has two focusable ends. Drag the center to move the interval. Include both endpoints in summaries and test again after a resize.
- **Pixels and loops.** Move with arrows, paint with Space or Enter and erase with Backspace or Delete on PixelCanvas. Keep SpritePlayer dimensions and frame order consistent with exports. DPad holds repeat until release or cancellation. Offer pause controls for scrolling text and animation, with explicit playback under reduced motion.
- **Filtering and charts.** Navigate Combobox with arrows, commit with Enter, dismiss the query with Escape and leave with Tab. Sort DataTable by raw values and format cells separately. Use stable IDs for Sankey flows and DonutChart segments. Verify keyboard activation matches a click and clear obsolete selections with the dataset.

## Interaction patterns in 0.4.0

- **Orientation.** [PlanetPanel.tsx](PlanetPanel.tsx) shares one `value` and `onValueChange` between Planet and Compass. Degrees wrap from 359 to 0. Test dragging, arrows and Page Up or Down. Size the Starfield layer and disable pointer events on decorative backgrounds. Prefer 3–8 short commands with icons and text labels in RadialMenu. Check Escape and focus restoration.
- **Instant feedback.** LiquidGauge reads a percentage from 0 to 100. Drive it with a separate Slider and label the original units. Size and clip its parent for `shape="fill"`. Keep both PeelSticker faces presentational. Support taps and a diagonal pull from the bottom right. Give ChoiceChips distinct string ids and allow deselection at the limit. Pair ConfettiButton with persistent confirmation. A burst alone does not indicate that an asynchronous save succeeded.
- **Browsing.** Give PageTurn and Filmstrip an ordered array of `{ id, label, content }` entries and share a zero-based `index`. Find the selected id again after filtering. Separate Magnifier and Hotspots into viewing modes. Set marker positions from 0 to 100 relative to the top left. Use `data-no-turn` for custom controls. Test keyboard navigation, touch release and pointer cancellation.
- **Flow editing.** Connect FlowCanvas node ids via `edges`. Drag or move with arrow keys, holding Shift for larger steps. Keep execution order independent of layout and selection. Use Left and Right to traverse TreeView branches and Enter to select a leaf. SplitPane direction describes pane layout. Give a vertical split a height. Double-click or press Enter to reset. LogStream pauses scrolling independently of the running task. Use stable log ids and bound long streams in the app.
- **Routes and schedules.** Pinch, double-click or Alt-scroll on PanZoom. Support +, −, arrows and Home. Exclude custom gesture regions with `data-no-pan`. Bind PathProgress and ElevationChart to a shared percentage. Preserve the map aspect ratio and sample heights at equal distance intervals. TimePicker uses `HH:mm`. Choose 13–23 or midnight on the inner ring and 1–12 outside. Press Enter to switch units. Date, time zone and overnight calculations belong to the host app.

## Gestures and equivalent controls in 0.3.0

| Task                        | Components                                 | Integration and checks                                                                                                                                                                                                  |
| --------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lighting and two-axis input | PowerButton, ColorWheel, XYPad, LevelFader | [LightPanel.tsx](LightPanel.tsx) separates power from settings. The wheel emits [hue 0–359, saturation 0–100]. XYPad starts at the bottom left. Tab through both axes and adjust with the arrow keys.                   |
| Selection                   | CoverFlow, WheelPicker, RouteMap, SeatMap  | The first three use indices. Use stable seat numbers and null aisles. Test Home, End, arrows, blocked seats and selection limits. Revalidate seats after changing a departure.                                          |
| Confirmation                | SplitFlap, SlideConfirm                    | Supply the complete accessible text. Release at 90% or more to confirm. Test short drags and cancellation. Two taps, Enter or Space are alternatives. Disable during submission and guard against duplicate writes.     |
| Editing graphics            | BezierEditor, GradientEditor, TransformBox | Both X coordinates span 0–1 and both Y coordinates span −0.5–1.5. Use at least two gradient stops with 0–100 offsets and six-digit hex colors. Size the transform container and record history on commit.               |
| Timeline                    | KineticType, Scrubber                      | Normalize frame numbers to 0–1 before passing progress. Pause automatic playback when reduced motion is enabled. Preserve scrubbing and legibility.                                                                     |
| Weekly plans                | WeekStrip, BarChart                        | Use local dates and consistent week starts. Derive the chart index from the selected date. Use calendar arithmetic across year boundaries. Label negative values, zero values and colors.                               |
| Task actions                | ReorderList, SwipeActions, CommandPalette  | Apply reordered IDs to the host state. The grip supports arrow keys and up/down buttons. The overflow button reveals swipe actions. The app owns keyboard shortcuts. Ignore composing Enter and restore focus on close. |

## Combine components

1. Keep the current and target values in state. Commit the intended value independently of intermediate animation frames. Make the interaction work with motion off. Prefer transform and opacity transitions to repeated page layout on pointer movement.
2. The components handle their own keyframes and springs. Respect `prefers-reduced-motion: reduce` for custom backgrounds, rotating records and scroll effects too. Keep labels, icons and selection feedback available.
3. Require a user gesture before playback. Use native radio buttons, buttons and focusable slider semantics. Include the visible button label in its accessible name. Give compact controls a comfortable touch target.
4. Try 320, 390 and 1280 px viewports. Test rapid changes, dragging beyond a boundary, pointer cancellation, Tab, arrows, Home, End and Esc. Check focus, overlays, values and disabled controls against both themes.
5. Use [MotionPanel.tsx](MotionPanel.tsx) to test a controlled dial, animated digits, rings and a cancellable sheet. Pass `en` for English labels. Add persistence according to the host app.
