// import type { APIRoute } from "astro";
// import { app } from "../../../firebase/server";
// import { getFirestore } from "firebase-admin/firestore";
// // Run once a day at midnight, to clean up the users
// // Manually run the task here https://console.cloud.google.com/cloudscheduler


// exports.accountcleanup = onSchedule("every day 00:00", async (event) => {
//   // Fetch all user details.
//   const inactiveUsers = await getInactiveUsers();

//   // Use a pool so that we delete maximum `MAX_CONCURRENT` users in parallel.
//   const promisePool = new PromisePool(
//       () => deleteInactiveUser(inactiveUsers),
//       MAX_CONCURRENT,
//   );
//   await promisePool.start();

//   logger.log("User cleanup finished");
// });


// export const get: APIRoute = async ({ redirect }) => {
//   try {
//     // Schedule the API call once a day at 00:00 (midnight)
//     cron.schedule("0 0 * * *", async () => {
//       await callMonkeytypeAPI();
//     });

//     return new Response("Scheduling Monkeytype API call successful", {
//       status: 200,
//     });
//   } catch (error) {
//     return new Response("Something went wrong", {
//       status: 500,
//     });
//   }
// };


// Create a function that takes sample_results.json and uploads it to the database