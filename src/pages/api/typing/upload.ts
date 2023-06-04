// import { getStorage, ref, uploadBytes } from "firebase/storage";
// import { app } from "../../../firebase/client";
// import typingResults from "../../../data/typingData.json";

// // Create a root reference
// const storage = getStorage(app);

// // Create a reference to the file
// const storageRef = ref(storage, "typing/typing_results.json");

// // Convert the JSON data to a File object
// const file = new File([JSON.stringify(typingResults)], "typing_results.json", {
//   type: "application/json",
// });

// // // Upload the file to Firebase Storage
// // uploadBytes(storageRef, file).then((snapshot) => {
// //   console.log("Uploaded a blob or file!");
// // }
// // );
