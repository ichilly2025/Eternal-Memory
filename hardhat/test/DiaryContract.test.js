const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("DiaryContract", function () {
  let diaryContract;
  let owner;
  let addr1;

  beforeEach(async function () {
    [owner, addr1] = await ethers.getSigners();
    const DiaryContract = await ethers.getContractFactory("DiaryContract");
    diaryContract = await DiaryContract.deploy();
  });

  describe("Create Diary", function () {
    it("Should create a public diary", async function () {
      const tx = await diaryContract.createDiary(
        "My First Diary",
        "This is my first diary content",
        "tag1,tag2",
        false
      );
      
      await expect(tx)
        .to.emit(diaryContract, "DiaryCreated")
        .withArgs(1, owner.address, await ethers.provider.getBlock('latest').then(b => b.timestamp), false, "tag1,tag2");
      
      const diary = await diaryContract.getDiary(1);
      expect(diary.title).to.equal("My First Diary");
      expect(diary.isPrivate).to.equal(false);
    });

    it("Should create a private diary", async function () {
      await diaryContract.createDiary(
        "encrypted_title",
        "encrypted_content",
        "encrypted_tags",
        true
      );
      
      const diary = await diaryContract.getDiary(1);
      expect(diary.isPrivate).to.equal(true);
    });

    it("Should reject title longer than 100 characters", async function () {
      const longTitle = "a".repeat(101);
      await expect(
        diaryContract.createDiary(longTitle, "content", "tags", false)
      ).to.be.revertedWith("Title must be 1-100 characters");
    });

    it("Should reject content longer than 1000 characters", async function () {
      const longContent = "a".repeat(1001);
      await expect(
        diaryContract.createDiary("title", longContent, "tags", false)
      ).to.be.revertedWith("Content must be 1-1000 characters");
    });
  });

  describe("Get Diaries", function () {
    it("Should only allow author to read their diary", async function () {
      await diaryContract.createDiary("Title", "Content", "tags", false);
      
      await expect(
        diaryContract.connect(addr1).getDiary(1)
      ).to.be.revertedWith("Not authorized");
    });

    it("Should return user's diary IDs", async function () {
      await diaryContract.createDiary("Diary 1", "Content 1", "tag1", false);
      await diaryContract.createDiary("Diary 2", "Content 2", "tag2", false);
      
      const myDiaries = await diaryContract.getMyDiaries();
      expect(myDiaries.length).to.equal(2);
      expect(myDiaries[0]).to.equal(1);
      expect(myDiaries[1]).to.equal(2);
    });
  });
});
