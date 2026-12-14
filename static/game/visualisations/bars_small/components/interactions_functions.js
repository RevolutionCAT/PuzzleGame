import { Move } from '../moves.js';


// other functions
export function FindTargets(container, draggedBar) {
    const targets = [];
    let bars = [...container.querySelectorAll(".bar")];
    if (bars.length === 0) return [];
    const indexOf = bar => Number(bar.closest(".bar-slot").dataset.index);

    // bars
    for (const bar of bars) {
        if (bar === draggedBar) continue;
        const rect = bar.getBoundingClientRect();
        const centre = (rect.left + rect.right) / 2; // position
        targets.push({ pos: centre, type: "bar", 
                       index: indexOf(bar), element: bar });
    }

    // before all bars (before the first bar)
    const firstRect = bars[0].getBoundingClientRect();
    const usualSpacing = bars[1].getBoundingClientRect().left - firstRect.right; // distance
    targets.push({ pos: firstRect.left - usualSpacing / 2, type: "between_bars", 
                   index: 0, element: bars[0] });


    // between bars + after the last bar
    for (const bar of bars) {
        const rect = bar.getBoundingClientRect();
        targets.push({ pos: rect.right + usualSpacing / 2, type: "between_bars", 
                       index: indexOf(bar) + 1, element: bar });
    }
    return targets;
}


export function UpdateClosestTarget(possibleTargets, mouseX) {
    return possibleTargets.reduce(
        (closest, target) => !closest || Math.abs(target.pos - mouseX) < Math.abs(closest.pos - mouseX) ? target : closest, null
    );
}


export function RearrangeBars(draggedBar, target, moveFlags, dragIndex) {
    if (moveFlags.barDrag && target.type === "between_bars" &&
        (target.index === dragIndex || target.index === dragIndex + 1)) return;
    console.log("target: ", target);

    const slot = draggedBar?.closest(".bar-slot");

    const move = new Move(target.type, moveFlags);
    const result = move.Happen(slot, {dataset: {index: target.index}});
    return result;
}