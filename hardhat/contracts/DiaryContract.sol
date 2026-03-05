// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract DiaryContract {
    struct Diary {
        uint256 id;
        address author;
        string title;        // 加密或明文，最多100字符
        string content;      // 加密或明文，最多1000字符
        string tags;         // 加密或明文，逗号分隔，最多5个标签
        uint256 timestamp;
        bool isPrivate;
    }
    
    uint256 private diaryCounter;
    mapping(uint256 => Diary) public diaries;
    mapping(address => uint256[]) private authorDiaries;
    
    event DiaryCreated(
        uint256 indexed id,
        address indexed author,
        uint256 timestamp,
        bool isPrivate,
        string tags  // 只有公开日记才有意义
    );
    
    modifier validDiaryData(string memory title, string memory content, string memory tags) {
        require(bytes(title).length > 0 && bytes(title).length <= 100, "Title must be 1-100 characters");
        require(bytes(content).length > 0 && bytes(content).length <= 1000, "Content must be 1-1000 characters");
        require(bytes(tags).length <= 500, "Tags too long"); // 5个标签 * 100字符
        _;
    }
    
    function createDiary(
        string memory title,
        string memory content,
        string memory tags,
        bool isPrivate
    ) external validDiaryData(title, content, tags) returns (uint256) {
        diaryCounter++;
        
        Diary memory newDiary = Diary({
            id: diaryCounter,
            author: msg.sender,
            title: title,
            content: content,
            tags: tags,
            timestamp: block.timestamp,
            isPrivate: isPrivate
        });
        
        diaries[diaryCounter] = newDiary;
        authorDiaries[msg.sender].push(diaryCounter);
        
        emit DiaryCreated(
            diaryCounter,
            msg.sender,
            block.timestamp,
            isPrivate,
            isPrivate ? "" : tags  // 私有日记不暴露标签
        );
        
        return diaryCounter;
    }
    
    function getDiary(uint256 id) external view returns (Diary memory) {
        require(id > 0 && id <= diaryCounter, "Invalid diary ID");
        Diary memory diary = diaries[id];
        require(diary.author == msg.sender, "Not authorized");
        return diary;
    }
    
    function getMyDiaries() external view returns (uint256[] memory) {
        return authorDiaries[msg.sender];
    }
    
    function getDiaryCount() external view returns (uint256) {
        return diaryCounter;
    }
}
