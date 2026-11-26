let moving = false;
const homeTitle = document.title;


async function assembly() {
  let frame = null;
  const res = await fetch("indexes.json")
  const data = await res.json();
  data.forEach(item => {
    try {
      const { name, description, path } = item;
      const block = document.createElement("div");
      block.classList.add("toolBlock")
      const nameElem = document.createElement("span");
      nameElem.classList.add("nameElem");
      nameElem.innerText = name;
      const descElem = document.createElement("span")
      descElem.classList.add("descElem");
      descElem.innerText = description;
      block.appendChild(nameElem);
      block.appendChild(descElem);
      document.getElementById("tools").appendChild(block);
      block.href = path;
      block.addEventListener('click', async ev => {
        if (moving) {
          return;
        }
        moving = true;
        //history.pushState(null, null, path);
        const selectElem = document.getElementById("select");
        const iframeContainer = document.getElementById("iframe-container");
        const iframeHeader = document.getElementById("iframe-header");

        const selectAnimation = selectElem.animate(
          [
            { opacity: 1, transform: "translateX(0px)" },
            { opacity: 0, transform: "translateX(-200px)" }
          ],
          {
            duration: 500,
            easing: "ease-in",
            fill: "forwards"
          }
        );

        frame = document.createElement('iframe');
        const frameLoaded = new Promise(resolve => {
          frame.addEventListener('load', resolve, { once: true });
          frame.addEventListener('error', resolve, { once: true });
        });
        frame.src = (location.pathname + path).replaceAll("//", "/");

        iframeContainer.style.display = "flex";
        iframeContainer.style.pointerEvents = "none";
        iframeContainer.appendChild(frame);

        try {
          await selectAnimation.finished;
          selectElem.style.display = "none";
          iframeHeader.style.display = "block";

          await frameLoaded;
          requestAnimationFrame(() => {
            iframeContainer.style.opacity = "1";
            iframeContainer.style.pointerEvents = "";
            moving = false;
            const frameTitle = frame.contentDocument?.title;
            if(frameTitle) {
              document.title = frameTitle;
            }
          });
        } catch (err) {
          iframeContainer.style.pointerEvents = "";
          moving = false;
          throw err;
        }
      })
    } catch (e) {
      console.log("組み立て中にエラーが発生しました: " + e.message)
    }
  });
  document.getElementById("back-button").addEventListener('click', ev => {
    if (moving) {
      return;
    }
    moving = true;
    document.getElementById("iframe-container").style.opacity = "0";
    setTimeout(() => {
      document.getElementById("iframe-container").style.display = "none";
      document.getElementById("iframe-header").style.display = "none";
      document.getElementById("select").style.display = "block";
      document.getElementById("select").animate(
        [
          { opacity: 0, transform: "translateX(-200px)" },
          { opacity: 1, transform: "translateX(0px)" }
        ],
        {
          duration: 500,
          easing: "ease-out",
          fill: "forwards"
        }
      )
      if (frame) {
        frame.remove();
      }
      document.title = homeTitle;
      moving = false;
    }, 500)
  })
}
assembly();