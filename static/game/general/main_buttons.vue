<script setup>
    defineProps({
        gameReady: {
            type: Boolean,
            default: false,
        },
    });

    const emit = defineEmits(["change-difficulty", "toggle-theme", "undo", "redo", "submit", "open-nav-bar"]);
</script>



<template>
    <div class="general">
        <button id="nav-toggle" :disabled="!gameReady" @click="emit('open-nav-bar')">☰</button>
        <button id="difficulty-button" :disabled="!gameReady" @click="emit('change-difficulty')">Change difficulty</button>
        <button id="theme-toggle" @click="emit('toggle-theme')">Switch theme</button>
    </div>

    <div id="undo-redo-box" class="game-control game-control--undo-redo">
        <button id="undo-button" :disabled="!gameReady" @click="emit('undo')">Undo</button>
        <button id="redo-button" :disabled="!gameReady" @click="emit('redo')">Redo</button>
    </div>

    <div id="submit-box" class="game-control game-control--submit">
        <button id="submit-button" :disabled="!gameReady" @click="emit('submit')">Submit</button>
    </div>
</template>




<style>
    button {
        background-color: #7e7b76;
        color: white;
        border: none;
        cursor: pointer;
        font-size: 1rem;
        transition: background-color 0.3s ease;
        border-radius: 4px;
        padding: 0.01rem 1rem;
        min-height: 37px;
    }

    button:hover {
        background-color: #333;
    }
    
    button:focus {
        border: 1.5px solid #222;
    }

    #undo-redo-box {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        padding: 0.75rem;
        width: 9rem;
        background: var(--gameSurface);
        border: 1px solid #aaa;
        border-radius: 0.5rem;
        border-radius: 8px 0 0 8px;
    }

    #undo-redo-box button {
        width: 100%;
    }
</style>




<style>
    #nav-toggle {
        position: fixed;
        aspect-ratio: 1 / 1;
        text-align: center;
        font-size: 1rem;
        top: 1%;
        left: 0.5%;
        padding: 0.1rem;
        border: none;
        cursor: pointer;
    }

    #difficulty-button {
        position: fixed;
        bottom: 1%;
        right: 0.5%;
        background-color: #979b8b;
        color: white;
        border: none;
        cursor: pointer;
    }

    #theme-toggle {
        position: fixed;
        top: 1%;
        right: 0.5%;
        z-index: 10;
    }

    #undo-button:disabled,
    #redo-button:disabled,
    #submit-button:disabled,
    #difficulty-button:disabled {
        cursor: not-allowed;
        opacity: 0.6;
    }
</style>