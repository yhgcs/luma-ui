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

## Combine components

1. Keep the current and target values in state. Commit the intended value independently of intermediate animation frames. Make the interaction work with motion off. Prefer transform and opacity transitions to repeated page layout on pointer movement.
2. The components handle their own keyframes and springs. Respect `prefers-reduced-motion: reduce` for custom backgrounds, rotating records and scroll effects too. Keep labels, icons and selection feedback available.
3. Require a user gesture before playback. Use native radio buttons, buttons and focusable slider semantics. Include the visible button label in its accessible name. Give compact controls a comfortable touch target.
4. Try 320, 390 and 1280 px viewports. Test rapid changes, dragging beyond a boundary, pointer cancellation, Tab, arrows, Home, End and Esc. Check focus, overlays, values and disabled controls against both themes.
5. Use [MotionPanel.tsx](MotionPanel.tsx) to test a controlled dial, animated digits, rings and a cancellable sheet. Pass `en` for English labels. Add persistence according to the host app.
