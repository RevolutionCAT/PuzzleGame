<script setup>
    import PuzzleElements from "./components/puzzle_elements.vue";
    import AttemptVisuals from "./components/attempt_visuals.vue";

    const props = defineProps({
        puzzle: {type: Array, required: true},
        moveHistory: {type: Array, required: true},
        auxiliary: {type: Array, required: true},
        markedBars: {type: Array, default: () => []},
        difficultyLevel: {type: Number, required: true},
        timerActive: {type: Boolean, default: false}
    });

    const emit = defineEmits(["move", "dismiss-timer"]);
</script>



<template>
    <PuzzleElements :puzzle="props.puzzle" :difficulty-level="props.difficultyLevel" 
                    :marked-bars="props.markedBars"  :timer-active="props.timerActive"
                    @move="(action, state) => emit('move', action, state)"
                    @dismiss-timer="emit('dismiss-timer')"/>

    <AttemptVisuals :move-history="props.moveHistory"/>
    <AuxiliarySpace :aux="props.auxiliary"
                    @move="(action, state) => emit('move', action, state)"/>
</template>



<style>
    #puzzle-container {
        display: flex;
        align-items: flex-end; /* bars align to the bottom, growing upward */
        width: 90%;
        height: 83%;
        max-width: 800px; /* don't let it get huge on rly wide monitors */
        min-width: 300px; /* don't let it get too cramped on small screen */
        margin: 20px auto 0;
        gap: 0.5rem;
        touch-action: none;
    }

    #moves-history-box {
        background: var(--movesLine);
        transition: .3s;
        width: 96%;
        margin: 1%;
        padding: 10px;
        border-radius: 5px;
        flex-grow: 1;
    }

    #auxiliary-space {
        background: var(--auxiliary);
    }
</style>