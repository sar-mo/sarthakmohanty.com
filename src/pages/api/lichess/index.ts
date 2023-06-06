export const getChessGames = async () => {
    const baseURL = "https://lichess.org";
    const response = await fetch(`${baseURL}/api/games/user/sarmonkey?max=5&perfType=rapid&rated=true`
    , {
        headers: {
            "Accept": "application/x-ndjson"
        }
    })
    const responseData = await response.text();

    // Split the response into individual JSON objects
    const responseObjects = responseData.trim().split('\n');

    // Parse each JSON object
    const parsedGames = responseObjects.map(obj => JSON.parse(obj));

    return parsedGames;
}