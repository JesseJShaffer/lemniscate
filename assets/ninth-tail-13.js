const scale = document.querySelector("#rail-weigh");
const rails = [...scale.querySelectorAll("input[name='rail']")];
const ledger = new Map(
  [...document.querySelectorAll("#rail-ledger tbody tr")].map((row) => [
    row.cells[0].textContent,
    {
      supply: Number(row.cells[1].textContent),
      charge: Number(row.cells[2].textContent),
    },
  ]),
);
const balance = scale.querySelector("output");

function weighRails() {
  let supply = 0;
  let charge = 0;
  for (const rail of rails.filter((option) => option.checked)) {
    supply += ledger.get(rail.value).supply;
    charge += ledger.get(rail.value).charge;
  }
  const net = supply - charge;
  const signedNet = net < 0 ? `−${-net}` : net > 0 ? `+${net}` : "0";
  balance.value = `${supply} − ${charge} = ${signedNet}`;
}

scale.addEventListener("change", weighRails);
for (const button of scale.querySelectorAll("button")) {
  button.addEventListener("click", () => {
    for (const rail of rails) {
      const { supply, charge } = ledger.get(rail.value);
      rail.checked = button.dataset.selection === "all" || supply > charge;
    }
    weighRails();
  });
}
weighRails();
scale.hidden = false;
