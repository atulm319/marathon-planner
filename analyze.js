import fs from 'fs';

function analyzeGarminData() {
    try {
        const rawData = fs.readFileSync('data/garmin_data.json', 'utf8');
        const root = JSON.parse(rawData);
        
        if (!root[0] || !root[0].summarizedActivitiesExport) {
            console.log("Structure not as expected.");
            return;
        }

        const data = root[0].summarizedActivitiesExport;

        // Sort by start time descending
        data.sort((a, b) => b.startTimeLocal - a.startTimeLocal);

        // Filter for running. 
        const runningActivities = data.filter(a => {
            return a.activityType === 'running';
        });
        
        if (runningActivities.length === 0) {
            console.log("No running activities found.");
            return;
        }

        const latestTimestamp = runningActivities[0].startTimeLocal;
        const ninetyDaysAgo = latestTimestamp - (90 * 24 * 60 * 60 * 1000);

        const recentRuns = runningActivities.filter(a => a.startTimeLocal > ninetyDaysAgo);

        // distance is likely in cm (based on 524895.019 being ~5.2km)
        // duration is in ms (based on 2171283.935 being ~36 mins)
        const totalDistanceKm = recentRuns.reduce((sum, a) => sum + (a.distance || 0), 0) / 100000; 
        const totalDurationHrs = recentRuns.reduce((sum, a) => sum + (a.duration || 0), 0) / (1000 * 3600);
        
        const maxDistanceKm = Math.max(...recentRuns.map(a => (a.distance || 0) / 100000));
        
        console.log("ANALYSIS_RESULT_START");
        console.log(JSON.stringify({
            totalRunsLast90Days: recentRuns.length,
            totalDistanceKm: totalDistanceKm.toFixed(2),
            avgWeeklyMileageKm: (totalDistanceKm / (90 / 7)).toFixed(2),
            avgPaceMinKm: (totalDurationHrs / totalDistanceKm * 60).toFixed(2),
            longestRunKm: maxDistanceKm.toFixed(2),
            latestRunDate: new Date(latestTimestamp).toISOString()
        }, null, 2));
        console.log("ANALYSIS_RESULT_END");
    } catch (e) {
        console.error("Error parsing JSON:", e);
    }
}

analyzeGarminData();
