<script>
    import { onMount } from 'svelte';
    import Chart from 'chart.js/auto';

    export let wpmList
    export let timeList
    
    let canvas;

    onMount(() => {
        const chart = new Chart(canvas, {
            type: 'line',
            data: {
                labels: timeList,
                datasets: [
                    {
                        label: 'WPM',
                        borderColor: 'green',
                        data: wpmList,
                        borderWidth: 5,
                        fill: true,
                        backgroundColor: 'rgba(0, 255, 0, 0.1)',
                    }
                ]
            }
        });
        return () => chart.destroy();
    });
</script>

<div class="chart-container">
    <canvas bind:this={canvas} />
</div>

<style>
    .chart-container {
        width: 100%;
        height: 100%;
    }
</style>