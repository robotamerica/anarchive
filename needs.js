const NEEDS=[
["the rent goes up","everyday everyday philosophy"],["the server goes down","technology technology everyday"],["a long winter","poetry literature everyday"],
["the library closes","literature literature technology"],["a friend burns out","poetry everyday poetry"],["the news is too much","poetry philosophy literature"],
["school bores everyone","philosophy literature art"],["the wall is painted grey","art art poetry"],["the power goes out","technology everyday poetry"],
["someone new arrives","everyday art literature"],["the festival loses its permit","art poetry everyday"],["nobody can agree","philosophy philosophy everyday"],
["the seed jar is empty","everyday technology everyday"],["they want your data","technology philosophy technology"],["the harvest is too big","everyday poetry art"],
["the old stories fade","literature poetry literature"],["work eats the week","philosophy poetry philosophy"],["the print shop needs hands","art literature art"]
].map(([name,w])=>({name,wants:w.split(" ")}));
if(typeof module!=="undefined")module.exports={NEEDS};
