
// import { getStorage, ref, uploadBytes } from "firebase/storage";
// import typingResults from "../../../data/typingResults.json";

// // Create a root reference
// const storage = getStorage();

// // Create a reference to file
// const storageRef = ref(storage, 'typing/typing_results.json');

// // Convert the JSON object to a Blob
// const blob = new Blob([JSON.stringify(typingResults)], { type: "application/json" });

// // Create a file from the Blob
// const file = new File([blob], "typing_results.json", { type: "application/json" });


// // 'file' comes from the Blob or File API
// uploadBytes(storageRef, file).then((snapshot) => {
//   console.log('Uploaded a blob or file!');
// });