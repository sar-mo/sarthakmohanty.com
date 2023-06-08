export const getChessGames = async () => {
    const baseURL = "https://lichess.org";
    const response = await fetch(`${baseURL}/api/games/user/sarmonkey?max=1&perfType=rapid&rated=true`
    ).then(response => response.text(), error => console.log(error));
    
    return response
}