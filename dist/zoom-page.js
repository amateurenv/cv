(function () {
  var image = document.querySelector("#slide, #page");
  var link = document.querySelector("#zoom-page");
  if (!image || !link) return;
  function update() { link.href = image.src; }
  image.addEventListener("load", update);
  update();
}());
