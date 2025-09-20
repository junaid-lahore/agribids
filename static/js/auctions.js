// Countdown Timer Example
document.addEventListener("DOMContentLoaded", function () {
    const timers = document.querySelectorAll(".auction-timer");

    timers.forEach(timer => {
        const timeStr = timer.querySelector("span").innerText;
        const endTime = new Date(timeStr);

        function updateTimer() {
            const now = new Date();
            const diff = endTime - now;

            if (diff <= 0) {
                timer.innerHTML = "<span class='text-danger fw-bold'>Expired</span>";
                return;
            }

            const hours = Math.floor(diff / (1000 * 60 * 60));
            const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const secs = Math.floor((diff % (1000 * 60)) / 1000);

            timer.querySelector("span").innerText = `${hours}h ${mins}m ${secs}s`;
        }

        updateTimer();
        setInterval(updateTimer, 1000);
    });
});
