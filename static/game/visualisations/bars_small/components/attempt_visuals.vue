<script setup>
    defineProps({
        moveHistory: {type: Array, required: true},
    })
</script>



<template>
    <div id="moves-history-box">
        <div
            v-for="(attempt, index) in moveHistory"
            :key="index"
            class="move-line"
        >
            <span class="move-attempt">{{ attempt.attempt }}.</span>
            <span
                v-for="(move, moveIndex) in attempt.moves"
                :key="moveIndex"
                class="move-box"
                :class="move.mark"
            >
            {{ move.move.move}}
            </span>
        </div>
    </div>


</template>