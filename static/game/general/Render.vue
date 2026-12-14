<script setup>
    import { onBeforeUnmount, onMounted, ref, shallowRef } from "vue";
    import * as acts from "./buttonActions.js";
    import { global } from "../globals.js";
    import { StartGame } from "../Main.js";
    import buttons from "./main_buttons.vue";

    const { puzzle, moveHistory, markedBars, difficultyLevel } = acts;

    const visualisationViewLoaders = import.meta.glob("../visualisations/*/puzzle.vue", {import: "default"});
    const visualisationLayoutLoaders = import.meta.glob("../visualisations/*/buttons.css");

    const activeVisualisation = shallowRef(null);
    const visualisationMode = ref("");
    const gameReady = ref(false);
    const errorMessage = ref("");



    async function LoadVisualisation(mode) {
        const viewPath = `../visualisations/${mode}/puzzle.vue`;
        const layoutPath = `../visualisations/${mode}/buttons.css`;
        const loadView = visualisationViewLoaders[viewPath];
        const loadLayout = visualisationLayoutLoaders[layoutPath];

        if (!loadView || !loadLayout) {
            throw new Error(`Visualisation "${mode}" is missing its Vue view or button layout.`);
        }

        const [view] = await Promise.all([loadView(), loadLayout()]);
        visualisationMode.value = mode;
        activeVisualisation.value = view;
    }



    async function run(action) {
        if (!gameReady.value) return;

        try {
            await action();
            errorMessage.value = "";
        } catch (error) {
            console.error(error);
            errorMessage.value = error instanceof Error ? error.message : String(error);
        }
    }


    onMounted(async () => {
        try {
            const game = await StartGame();
            puzzle.value = game.puzzle;
            difficultyLevel.value = global.currentRules.level;
            await LoadVisualisation(game.gameMode);
            gameReady.value = true;
        } catch (error) {
            console.error(error);
            errorMessage.value = error instanceof Error ? error.message : String(error);
        }
    });

    onBeforeUnmount(acts.ClearTimer);
</script>


<template>
    <div id="page-wrapper">
        <div class="game-shell" :data-visualisation="visualisationMode">
            <buttons
                :game-ready="gameReady"
                @submit="run(acts.Submit)"
                @undo="run(acts.Undo)"
                @redo="run(acts.Redo)"
                @change-difficulty="run(() => acts.ChangeDifficulty(LoadVisualisation))"
                @toggle-theme="run(acts.ToggleTheme)"
                @open-nav-bar="run(acts.OpenNavBar)"
            />
            <main id="game-area">
                <component
                    v-if="activeVisualisation"
                    :is="activeVisualisation"
                    :puzzle="puzzle"
                    :move-history="moveHistory"
                    :marked-bars="markedBars"
                    :difficulty-level="difficultyLevel"
                    :timer-active="markedBars.length > 0"
                    @dismiss-timer="acts.ClearTimer"
                    @move="acts.Move"
                />
            </main>
        </div>
        <p v-if="errorMessage" class="error-message" role="alert">{{errorMessage}}</p>
    </div>
</template>



<style>
    :root {
        --bg: #ffffff;
        --gameSurface: #f4f4f4;
        --movesLine: #e8e6e6;
        --auxiliary: #b5b5b5;
    }

    :root[data-theme="dark"] {
        --bg: #282727;
        --gameSurface: #434040;
        --movesLine: #535353;
        --auxiliary: #2d2d2d;
    }

    body {
        background: var(--bg);
        transition: .3s;
        display: flex;
        justify-content: center;
        align-items: center;
        height: 100%;
        margin: 0;
        font-family: Arial, sans-serif;
        overflow: hidden;
    }

    .game-shell {
        position: relative;
        transition: .3s;
        width: min(50vw, 800px);
        height: 70vh;
        max-width: 800px;
    }

    #page-wrapper {
        display: flex;
        height: 100vh;
        width: 100vw;
        align-items: center;
        justify-content: center;
        gap: 20px;
    }

    #game-area {
        position: relative;
        display: flex;
        background-color: var(--gameSurface);
        flex-direction: column;
        align-items: center;
        width: 100%;
        height: 100%;
        border-radius: 0.2rem;
        border-top-left-radius: 0;
    }
</style>


<style>
    .error-message {
        position: fixed;
        top: 10px;
        right: 300px;
        z-index: 20;
        color: #aa3535;
        padding: 0.75rem;
        border-radius: 4px;
    }
</style>


<style>
    .game-end-overlay {
        position: fixed;
        inset: 0;
        z-index: 1000;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: rgba(0, 0, 0, 0.45);
    }

    .game-end-popup {
        min-width: 260px;
        padding: 28px;
        text-align: center;
        background: white;
        border-radius: 8px;
        box-shadow: 0 6px 24px rgba(0, 0, 0, 0.3);
    }

    .game-end-popup p {
        margin: 0;
        font-size: 24px;
        font-weight: bold;
    }

    .game-end-popup button {
        margin: 22px 0 0;
    }
</style>