const button = document.querySelector("#btn_trailer");
const body = document.querySelector("body");
// console.log(button);

button.addEventListener("click", function () {
  //   console.log("ok");
  displaytrailer();
});

function displaytrailer() {
  let backgroundTrailer = document.createElement("div");
  let videoTrailer = document.createElement("iframe");
  let buttonClose = document.createElement("span");

  videoTrailer.setAttribute("width", "500px");
  videoTrailer.setAttribute("height", "400px");
  videoTrailer.setAttribute(
    "src",
    "https://www.youtube.com/embed/mqqft2x_Aa4?autoplay=1"
  );

  buttonClose.textContent = "X";
  backgroundTrailer.setAttribute("class", "bacgroundTrailer");
  buttonClose.setAttribute("class", "buttonClose");

  buttonClose.addEventListener("click", function () {
    body.removeChild(backgroundTrailer);
  });
  backgroundTrailer.appendChild(videoTrailer);
  backgroundTrailer.appendChild(buttonClose);
  body.appendChild(backgroundTrailer);
}

const header = document.querySelector("header");

window.addEventListener("scroll", function () {
  if (window.scrollY > 100) {
    header.classList.add("is-special");
  } else {
    header.classList.remove("is-special");
  }
});

// coockies pop up//
var cook = document.querySelector(".cook");
var modal = document.querySelector(".modal");
var modalClose = document.querySelector(".modal-close");

setTimeout(function () {
  modal.classList.add("is-active");
}, 2000);

setInterval(function () {}, 1000);

modalClose.addEventListener("click", function (event) {
  event.preventDefault();
  modal.classList.remove("is-active");
});

cook.addEventListener("click", function (event) {
  event.preventDefault();
  modal.classList.remove("is-active");
});

// side bar giphy//
var giphy = document.querySelector("figure");

window.addEventListener("scroll", function () {
  var scrollMax = document.body.scrollHeight - window.innerHeight;
  var percentScroll = (window.scrollY / scrollMax) * 100;

  if (percentScroll >= 10) {
    giphy.classList.add("is-active");
  } else {
    giphy.classList.remove("is-active");
  }
});
