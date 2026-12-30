# Perigee user guide

Perigee is a countdown that draws your deadline as an orbit. You use it in the browser at <https://zainkhan20078-spec.github.io/perigee/>.

## Contents

- [Quick start](#quick-start)
- [Reading the screen](#reading-the-screen)
- [Setting a deadline](#setting-a-deadline)
- [Previewing another moment](#previewing-another-moment)
- [Themes](#themes)
- [When the deadline arrives](#when-the-deadline-arrives)
- [Using it on a phone](#using-it-on-a-phone)
- [Keyboard and accessibility](#keyboard-and-accessibility)
- [Saved data and privacy](#saved-data-and-privacy)
- [Troubleshooting](#troubleshooting)

## Quick start

1. Open the [live page](https://zainkhan20078-spec.github.io/perigee/). On a first visit it shows a sample countdown.
2. Select **Set a deadline**.
3. Type a name, pick a date and time, and select **Start countdown**.

That is all. Your countdown is now on screen and saved in your browser.

## Reading the screen

One trip around the ellipse runs from the start of the countdown to the deadline. The craft starts at the bottom, travels counter-clockwise and returns there when time is up.

![The Perigee screen in the Night theme with 14 numbered callouts, from the planet and orbit on the left to the milestone list and controls on the right](media/guide/screen.png)

1. **Planet.** The point the craft orbits.
2. **Craft.** Where you are now between start and deadline. It moves slowly at the far end of the orbit and fastest near the planet, so it speeds up as the deadline nears.
3. **Shaded area.** The share of time already used. Half the area shaded means half the time has gone.
4. **Travelled path.** The part of the orbit the craft has covered.
5. **Ticks.** Sixty marks, each one sixtieth of the whole countdown. Every fifth is longer. They bunch up at the far end, where the craft is slow.
6. **Milestones on the orbit.** A filled circle is done. A thick ring is next. A thin ring comes later.
7. **Deadline at perigee.** Perigee is the point of the orbit closest to the planet. The last milestone, the deadline, sits here.
8. **Days and time.** Time left, as whole days, then hours, minutes and seconds.
9. **Milestone list.** Each milestone with **Done** or the rough time until it, such as "in 15 h" or "in 4 days".
10. **Preview slider.** Shows the countdown at another moment.
11. **Live.** Returns to the present. It is greyed out when you are already there.
12. **Countdown menu.** Switches between the three samples and your own deadline.
13. **Set a deadline.** Creates your own countdown.
14. **Themes.** Night, Dawn and Eclipse.

At the top right are today's date and the current time. Under the countdown's name is the date and time of its deadline. On a narrow screen the same parts are stacked in one column.

The three samples (Lunar orbit insertion, Spring release freeze and Chamonix ultra start) are made-up data. Their dates are set relative to the moment the page loads.

## Setting a deadline

Select **Set a deadline**.

![The Set a deadline dialog in the Dawn theme, with a name, a date and time, Cancel and Start countdown](media/set-deadline.png)

| Field | What to enter |
| --- | --- |
| **What are you counting down to?** | A name of up to 40 characters. It is required. A name made only of spaces becomes "My deadline". |
| **When is it?** | A date and time in your local time zone, in the future and at most 9999 days ahead. It is filled in as one week from now. The field's layout follows your browser's settings. |

Select **Start countdown** to save, or **Cancel** to close without changes.

The app shows these messages for an unusable date:

- `Choose a time in the future.`
- `Choose a date no later than 19 July 2054 at 10:41.` The date and time in this message are 9999 days from the moment you see it, so yours will differ.

If you leave a field empty, your browser shows its own "required field" message.

Your countdown starts at the moment you create it. It gets four milestones:

| Milestone | Position |
| --- | --- |
| A quarter of the way | 25% of the time |
| Halfway | 50% |
| Three quarters | 75% |
| The name you typed | The deadline |

**You can keep one deadline of your own.** A new one replaces the old one without asking. There is no edit or delete button. To change a name or date, set the deadline again: the form opens blank, and the countdown restarts from that moment. The samples remain in the menu.

## Previewing another moment

A preview shows how the countdown will look, or looked, at a different point. It does not change the deadline.

- **Drag the orbit.** Press on or near the orbit line, then drag. You can also just click or tap a point on it. A drag stops at the deadline point instead of jumping from the end back to the start.
- **Use the Preview slider.** Drag it, or focus it and press the arrow keys. Each arrow press moves one thousandth of the countdown.
- **Select a milestone** in the list. The craft glides to it.
- **Select Live** to return to the present.

During a preview, the days, time, craft, shading and milestone list all describe the previewed moment. The date and clock at the top still show the real time. An active **Live** button tells you that you are in a preview.

Choosing another countdown, setting a deadline or reloading the page also returns to the present.

## Themes

Select one of the three round swatches. Your choice is saved. Night is the default.

| Night | Dawn | Eclipse |
| --- | --- | --- |
| ![Night theme: dark blue with a yellow craft](media/night.png) | ![Dawn theme: pale blue and peach with a red craft](media/dawn.png) | ![Eclipse theme: black with a pink craft and an eclipsed planet](media/eclipse.png) |

## When the deadline arrives

- The days and time are replaced by **Arrived**, with the time since underneath: "just now", then for example "12 min ago", "5 h ago" or "3 days ago".
- The craft rests at perigee, the whole ellipse is shaded and every milestone reads **Done**.
- There is no sound, alarm or notification.
- The countdown stays until you set a new one or pick another from the menu.

Dragging the slider to the far right shows this state early, as a preview.

## Using it on a phone

Open <https://zainkhan20078-spec.github.io/perigee/> in your phone's browser. There is nothing to install.

![Three phone screens showing Perigee in the Night, Dawn and Eclipse themes](media/phones.png)

- Touch and drag the orbit line to preview. Swipe elsewhere to scroll.
- You can add the page to your home screen as an ordinary browser bookmark. It is not an installable app and has no offline support.
- It does not replace your phone's lock screen, and it does not stop the screen from turning off.

## Keyboard and accessibility

- **Tab** moves through the milestone list, the Preview slider, **Live** (only during a preview), the countdown menu, **Set a deadline** and the themes. The focused control has an outline.
- **Enter** or **Space** selects a focused button, including a milestone.
- **Arrow keys** move the Preview slider and switch themes.
- In the dialog, **Esc** closes it and **Enter** in a field starts the countdown.
- The orbit cannot be dragged with the keyboard. Use the slider or the milestone list.
- The orbit drawing is hidden from screen readers. The countdown is text, marked as a timer that does not announce every second. The slider reports its position in words, for example "63% of the way, 23 days 6 hours left".
- Which milestone is next is shown only visually. **Done** and the time until each milestone are text.
- If your system asks for reduced motion, the opening sweep and the gliding are turned off.

The interface is in English, with British date formats.

## Saved data and privacy

Perigee saves three things in your browser's local storage, under the key `perigee`:

- your theme
- the countdown you last picked from the menu
- your own deadline: its name, start time and deadline time

The app does not send any of this anywhere. It does not sync between browsers or devices. Previews are not saved.

The page does request its typeface, [B612](https://fonts.google.com/specimen/B612), from Google Fonts. That means your browser contacts Google when the page loads. The page itself is served by GitHub Pages.

**To clear the saved data,** delete the site data for `zainkhan20078-spec.github.io` in your browser's settings. That also clears data for any other page on that address. To remove only Perigee's data, open the browser's developer console on the page, run this and reload:

```js
localStorage.removeItem('perigee')
```

## Troubleshooting

| What you see | Why | What to do |
| --- | --- | --- |
| Your deadline or theme is gone after closing a private window | Private windows discard saved data when closed | Use a normal window |
| Settings are lost on every reload | Your browser is blocking storage for the page. The countdown works only for that visit | Allow site data for `zainkhan20078-spec.github.io` |
| The lettering looks different | B612 could not load, for example when offline, so a system font is used | Reconnect and reload |
| Your countdown is missing in another browser or on another device | Data is saved per browser and does not sync | Set the deadline again there |
| A sample countdown has moved or restarted | Samples are set relative to when the page loads | Set your own deadline for a fixed date |
| Your old deadline has disappeared | Only one is kept, and a new one replaces it | Set it again |
| The last milestone says one more day than the big number | The list rounds to the nearest day. The big number counts whole days | Nothing is wrong |
