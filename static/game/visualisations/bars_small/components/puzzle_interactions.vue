<script setup>
    import { ref, onBeforeUnmount } from 'vue';
    import { DragGesture } from '@use-gesture/vanilla';
    import { FindTargets, UpdateClosestTarget, RearrangeBars } from './interactions_functions.js';

    const props = defineProps({ // for data coming in
        puzzle: { type: Array, required: true },
        timerActive: {type: Boolean, default: false},
    });

    const emit = defineEmits(["move", "dismiss-timer"]); // for data coming out

    // drag has bar + drag info
    const drag = ref(null); // { index, pointerId, start X/Y, offsetX/Y, rect left/right/top, width, height, active }
    const selectedIndex = ref(null);
    const pointerIndex = ref(0);

    let gesture = null;
    let flick = {vx: 0, time: 0} // velocity in px/ms   + when it was measured
    
    let latestClientX = 0;

    let possibleTargets = [];
    let currentTargetX = null; // float later on
    let puzzleContainer = null;
    
    let consideredElement = null;

    const moveFlags = {barDrag: false, select: false, split: false, pointerDrag: false, pivot: false};


    function AttachGesture(element) {
        gesture?.destroy();
        gesture = new DragGesture(element, ({ last, direction: [dir_x], velocity: [velocity_x] }) => {
            if (last) return;
            flick = {vx: dir_x * velocity_x, time: performance.now()};
        }, {
            filterTaps: true,
            pointer: { capture: false }
        });
    }
    onBeforeUnmount(() => gesture?.destroy());


    function PredictMousePosition() {
        const fresh = performance.now() - flick.time < 80; // user paused before release -> no flick
        return latestClientX + (fresh ? flick.vx * 25 : 0);
    }


    function ResetInteraction() {
        for (const key in moveFlags) moveFlags[key] = false;
        consideredElement = null;
        drag.value = null;
        currentTargetX = null;
        possibleTargets = [];
    }


    function ResolveFlags(active) {
        if (moveFlags.select && moveFlags.split) {
            moveFlags.select = !active;
            moveFlags.split = active;
        }
    }


    // pointers and stuff
    function OnPointerDown(event) {
        if (drag.value || event.button !== 0) return; // ignore 2nd finger and right click
        puzzleContainer = event.target.closest("#puzzle-container");
        if (!puzzleContainer) return;

        if (props.timerActive) { emit("dismiss-timer"); return; }

        const slot = event.target.closest(".bar-slot");
        const index = slot ? Number(slot.dataset.index) : null;

        consideredElement = event.target.closest(".bar, .pointer, .pivot");
        if (!consideredElement) {
            moveFlags.select = true;
            moveFlags.split = true;
        } else {
            moveFlags.barDrag = consideredElement.matches(".bar");
            moveFlags.pointerDrag = consideredElement.matches(".pointer");
            moveFlags.pivot = consideredElement.matches(".pivot");
        }

        const element = consideredElement ?? puzzleContainer;
    //    if (moveFlags.barDrag || moveFlags.pointerDrag)
      //      possibleTargets = FindTargets(puzzleContainer, consideredElement);


        possibleTargets = FindTargets(puzzleContainer, consideredElement);
        const barCount = puzzleContainer.querySelectorAll(".bar").length;
        if (moveFlags.split)
            possibleTargets = possibleTargets.filter(target => target.type === "between_bars" && target.index > 0 
                                                                                        && target.index < barCount);
        if (moveFlags.pointerDrag || moveFlags.pivot)
            possibleTargets = possibleTargets.filter(target => target.type === "bar");
        
        
        const rect = element.getBoundingClientRect();
        drag.value = {
            index,
            type: moveFlags.barDrag ? 'bar' : moveFlags.pointerDrag ? 'pointer' : null,
            pointerId: event.pointerId,
            startX: event.clientX, startY: event.clientY, // mouse starting point
            offsetX: 0, // mouse offset X
            offsetY: 0, // mouse offset Y
            left: rect.left, right: rect.right, top: rect.top, // rect
            width: rect.width, height: rect.height, // width height
            active: false // drag active or nah
        };
        
        element.setPointerCapture(event.pointerId);
    }


    function OnPointerMove(event) {
        if (drag.value?.pointerId !== event.pointerId) return;
        latestClientX = event.clientX;

        const offsetX = event.clientX - drag.value.startX;
        const offsetY = event.clientY - drag.value.startY;
        const active = drag.value.active || Math.hypot(offsetX, offsetY) >= 4;
        drag.value = { ...drag.value, active, offsetX: active ? offsetX : 0, offsetY: active ? offsetY : 0 };

        if (active) {
            ResolveFlags(true);
            if (moveFlags.barDrag || moveFlags.pointerDrag)
                currentTargetX = UpdateClosestTarget(possibleTargets, latestClientX)?.pos ?? null;
        }

    }


    function OnPointerUp(event) {
        if (drag.value?.pointerId !== event.pointerId) return;

        const {index, active} = drag.value;
        latestClientX = event.clientX;
        ResolveFlags(active);

        try {
            if (!active) {
                if (moveFlags.barDrag)
                    selectedIndex.value = selectedIndex.value === index ? null : index;
                return;
            }

            const target = UpdateClosestTarget(possibleTargets, PredictMousePosition());
            if (!target) return;

            const result = RearrangeBars(consideredElement, target, moveFlags, index);
            if (!result) return;

            emit("move", result.playerAction, result.currentState, result.effects ?? {});
        } finally {
            ResetInteraction();
        }
    }

    function OnPointerCancel(event) {
        if (drag.value?.pointerId !== event.pointerId) return;
        ResetInteraction();
    }

    defineExpose({drag, pointerIndex, OnPointerDown, OnPointerMove, OnPointerUp, OnPointerCancel, AttachGesture});
</script>

<template>
</template>