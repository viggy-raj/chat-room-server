var rand1=Math.floor(Math.random()*6+1);
var rand2=Math.floor(Math.random()*6+1);
rand1=String("./images/dice"+rand1+".png");
rand2=String("./images/dice"+rand2+".png");
document.querySelector(".img1").setAttribute("src",rand1);
document.querySelector(".img2").setAttribute("src",rand2);
