<script>
    import { onMount } from 'svelte';
    import Chart from 'chart.js/auto';

    export let wpmList
    export let timeList
    
    let ctx;
    let canvas;

    onMount(() => {
        ctx = canvas.getContext('2d');
        var chart = new Chart(ctx, {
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