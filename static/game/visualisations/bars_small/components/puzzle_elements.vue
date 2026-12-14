<script setup>
    import { computed, ref, onMounted } from 'vue';
    import Interactions from "./puzzle_interactions.vue";

    const props = defineProps({
        puzzle: {type: Array, required: true},
        markedBars: {type: Array, default: () => []},
        difficultyLevel: {type: Number, required: true},
        timerActive: {type: Boolean, default: false},
    });
    const emit = defineEmits(["move", "dismiss-timer"]);
    
    const container = ref(null);
    const interactions = ref(null);

    onMounted(() => interactions.value?.AttachGesture(container.value));

    const markById = computed(() => 
        Object.fromEntries(props.markedBars.map(({object, mark}) => [object, mark])));

    const maxValue = computed(() =>
        Math.max(1, ...props.puzzle.map(bar => bar.value))
    );
</script>


<template>
    <Interactions
        ref="interactions"
        :puzzle="props.puzzle"
        :timer-active="timerActive"
        @move="(action, state, effects) => emit('move', action, state, effects)"
        @dismiss-timer="emit('dismiss-timer')"
    />
    <div 
        id="puzzle-container" ref="container"
        @pointermove="interactions?.OnPointerMove"
        @pointerup="interactions?.OnPointerUp"
        @pointercancel="interactions?.OnPointerCancel"
        @pointerdown="interactions?.OnPointerDown"
    >
        <div
            v-for="(bar, index) in props.puzzle" 
            :key="bar.index ?? index" 
            class="bar-slot"
            :data-index="index"
        >
            <div 
                class="bar"
                :class="[
                    markById[bar.index],
                    {selected: interactions?.selectedIndex === index}
                ]"
                :style="{height: `${(bar.value / maxValue)*100}%`}"
            />
            <div
                v-if="props.difficultyLevel >= 4 && index === interactions?.pointerIndex"
                class="pointer"
                :class="{
                    'pointer-source-hidden': interactions?.drag?.type === 'pointer'
                }"
                :style="{bottom: `calc(${(bar.value/maxValue)*100}% + 1rem)`}"
            />
        </div>
        <div
            v-if="interactions?.drag?.type === 'bar'"
            class="bar-drag-ghost"
            :style="{
                left: `${interactions.drag.left}px`,
                top: `${interactions.drag.top}px`,
                width: `${interactions.drag.width}px`,
                height: `${interactions.drag.height}px`,
                transform: `translate3d(${interactions.drag.offsetX}px, ${interactions.drag.offsetY / 1.1}px, 0)`
            }"
        >
            <div class="bar dragged bar-drag-ghost__bar" />
        </div>
        <div
            v-if="interactions?.drag?.type === 'pointer'"
            class="pointer pointer-drag-ghost"
            :style="{
                left: `${interactions.drag.left}px`,
                top: `${interactions.drag.top}px`,
                bottom: 'auto',
                transform: `translate3d(${interactions.drag.offsetX}px, 0, 0)`
            }"
        >
        </div>

    </div>
</template>


<style scoped>
    #puzzle-container {
        display: flex;
        align-items: stretch; /* slots fill height */
        width: 90%;
        height: 83%;
        margin: 20px auto 0;
        gap: 0.5rem;
    }

    .bar-slot {
        position: relative;
        flex: 1;
        min-width: 0;
        height: 100%;
        display: flex;
        align-items: flex-end;
        touch-action: none;
    }

    .bar {
        width: 100%;
        --bar-color: rgb(155, 199, 236);
        box-sizing: border-box;
        background-color: var(--bar-color);
        border-radius: 0.41rem;
        user-select: none;
        transition: transform 0.15s ease, background-color 0.15s ease;
    }
    .bar-source-hidden {
        visibility: hidden;
    }

    .bar:hover,
    .bar.selected {
        border: 1px solid #2c2b2b; 
    }
    
    .bar.dragged {
        --bar-color: rgb(169, 208, 229);
        will-change: transform;
    }
    
    /* colors */
    .bar.green {
        --bar-color: #7ee68a;
    }
    .bar.yellow {
        --bar-color: #e0e38f;
    }
    .bar.gray {
        --bar-color: #7c7b7b;
    }
    .bar.selected {
        --bar-color: rgb(220, 135, 185);
    }

    /* ghost bar copy when player moves the bar */
    .bar-drag-ghost { /* ghost bar container */
        position: fixed;
        z-index: 100;
        pointer-events: none;
        will-change: transform;
        transition: none;
    }
    .bar-drag-ghost__bar { /* ghost bar itself */
        width: 100%;
        height: 100%;
        border: 1px solid #2c2b2b; 
        animation: bar-lift 120ms ease-out both;
    }

    @keyframes bar-lift {
        from { transform: translateY(0); } to { transform: translateY(-20px); }
    }

    .pointer {
        position: absolute;
        left: 50%;
        transform: translateX(-50%);
        z-index: 2;
        width: 0;
        height: 0;
        border-left: 7px solid transparent;
        border-right: 7px solid transparent;
        border-top: 12px solid #222;
        border-radius: 50%;
        cursor: grab;
        touch-action: none;
    }

    .pointer-source-hidden {
        visibility: hidden;
    }

    .pointer-drag-ghost {
        position: fixed;
        z-index: 100;
        pointer-events: none;
    }
</style>

<style scoped>
</style>

 
<style>
    #moves-history-box .move-line {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 2px 6px;
        margin-bottom: 4px;
        background-color: #bdbbbb;
        border-radius: 4px;
    }

    #moves-history-box .move-attempt {
        min-width: 2em; /* keeps "9." and "10." aligned */
        font-weight: bold;
        color: black;
    }

    #moves-history-box .move-box {
        padding: 0 8px;
        height: 20px;
        line-height: 20px;
        color: black;
        border-radius: 3px;
        white-space: nowrap;
    }

    #moves-history-box .move-box.green {
        background-color: #7ee68a;
    }
    #moves-history-box .move-box.yellow {
        background-color: #e0e38f;
    }
    #moves-history-box .move-box.gray {
        background-color: #7c7b7b;
    }
</style>