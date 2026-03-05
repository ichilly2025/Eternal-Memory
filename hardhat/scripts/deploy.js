const hre = require("hardhat");

async function main() {
  console.log("Deploying DiaryContract to Arbitrum Sepolia...");

  const DiaryContract = await hre.ethers.getContractFactory("DiaryContract");
  const diary = await DiaryContract.deploy();

  await diary.waitForDeployment();

  const address = await diary.getAddress();
  console.log("DiaryContract deployed to:", address);
  console.log("\nSave this address to your backend and frontend configuration!");
  console.log("\nVerify contract with:");
  console.log(`npx hardhat verify --network arbitrumSepolia ${address}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
