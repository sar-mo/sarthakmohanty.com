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
    <canvas bind:this={canvas} aria-hidden="true"></canvas>
</div>
<details>
    <summary>View typing results as a table</summary>
    <table>
        <caption>Typing speed by test date</caption>
        <thead><tr><th scope="col">Date</th><th scope="col">WPM</th></tr></thead>
        <tbody>
            {#each timeList as time, index}
                <tr><td>{time}</td><td>{wpmList[index]}</td></tr>
            {/each}
        </tbody>
    </table>
</details>

<style>
    details { margin-top: 1rem; }
    summary { cursor: pointer; }
    table { border-collapse: collapse; margin-top: 0.5rem; }
    th, td { text-align: left; padding: 0.4rem 0.8rem; border-bottom: 1px solid #a6a8ff; }
    .chart-container {
        width: 100%;
        height: 100%;
    }
</style>