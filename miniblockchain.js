// ============================================
// MINI-BLOCKCHAIN LAB
// Blockchain implementation using Node.js
// ============================================

const crypto = require("crypto");

// ============================================
// 1. BLOCK CLASS
// ============================================

class Block {
    constructor(index, timestamp, data, previousHash = "0", difficulty = 3) {
        this.index = index;
        this.timestamp = timestamp;
        this.data = data;
        this.previousHash = previousHash;
        this.nonce = 0;
        this.difficulty = difficulty;

        this.merkleRoot = this.calculateMerkleRoot();
        this.hash = this.calculateHash();
    }

    // Calculate SHA-256 hash
    calculateHash() {
        const blockContent = JSON.stringify({
            index: this.index,
            timestamp: this.timestamp,
            data: this.data,
            previousHash: this.previousHash,
            nonce: this.nonce,
            difficulty: this.difficulty,
            merkleRoot: this.merkleRoot
        });

        return crypto
            .createHash("sha256")
            .update(blockContent)
            .digest("hex");
    }

    // Calculate Merkle Root from transaction data
    calculateMerkleRoot() {
        let transactions = Array.isArray(this.data)
            ? this.data
            : [this.data];

        let hashes = transactions.map(transaction =>
            crypto
                .createHash("sha256")
                .update(JSON.stringify(transaction))
                .digest("hex")
        );

        if (hashes.length === 0) {
            return crypto.createHash("sha256")
                .update("")
                .digest("hex");
        }

        // Continue hashing until one root remains
        while (hashes.length > 1) {
            let newLevel = [];

            for (let i = 0; i < hashes.length; i += 2) {
                const left = hashes[i];

                // Duplicate the last hash if the number is odd
                const right = hashes[i + 1] || left;

                const combinedHash = crypto
                    .createHash("sha256")
                    .update(left + right)
                    .digest("hex");

                newLevel.push(combinedHash);
            }

            hashes = newLevel;
        }

        return hashes[0];
    }

    // Proof of Work mining
    mineBlock(difficulty) {
        const target = "0".repeat(difficulty);

        const startTime = process.hrtime.bigint();

        while (!this.hash.startsWith(target)) {
            this.nonce++;
            this.hash = this.calculateHash();
        }

        const endTime = process.hrtime.bigint();

        const miningTime = Number(endTime - startTime) / 1e6;

        console.log(`Block ${this.index} mined!`);
        console.log(`Nonce: ${this.nonce}`);
        console.log(`Hash: ${this.hash}`);
        console.log(`Mining time: ${miningTime.toFixed(2)} ms`);

        return miningTime;
    }
}


// ============================================
// 2. BLOCKCHAIN CLASS
// ============================================

class Blockchain {
    constructor() {
        this.difficulty = 3;

        // Create and mine the Genesis Block
        const genesisBlock = this.createGenesisBlock();

        console.log("Mining Genesis Block...");
        genesisBlock.mineBlock(this.difficulty);

        this.chain = [genesisBlock];
    }

    // Create Genesis Block
    createGenesisBlock() {
        return new Block(
            0,
            Date.now(),
            "Genesis Block",
            "0",
            this.difficulty
        );
    }

    // Get the latest block
    getLatestBlock() {
        return this.chain[this.chain.length - 1];
    }

    // Add a new block
    addBlock(newBlock) {
        newBlock.previousHash = this.getLatestBlock().hash;

        // Recalculate hash after setting previousHash
        newBlock.hash = newBlock.calculateHash();

        // Mine the new block
        newBlock.mineBlock(this.difficulty);

        this.chain.push(newBlock);
    }

    // Validate the entire blockchain
    isChainValid() {
        const target = "0".repeat(this.difficulty);

        for (let i = 0; i < this.chain.length; i++) {
            const currentBlock = this.chain[i];

            // Check whether the stored hash is correct
            if (currentBlock.hash !== currentBlock.calculateHash()) {
                console.log(`Block ${i} has an invalid hash!`);
                return false;
            }

            // Check Proof of Work
            if (!currentBlock.hash.startsWith(target)) {
                console.log(`Block ${i} has invalid Proof of Work!`);
                return false;
            }

            // Check connection with previous block
            if (i > 0) {
                const previousBlock = this.chain[i - 1];

                if (currentBlock.previousHash !== previousBlock.hash) {
                    console.log(`Block ${i} has an invalid previous hash!`);
                    return false;
                }
            }
        }

        return true;
    }
}


// ============================================
// 3. CREATE THE BLOCKCHAIN
// ============================================

console.log("\n========== CREATING BLOCKCHAIN ==========\n");

const myBlockchain = new Blockchain();


// ============================================
// 4. ADD SAMPLE TEA DELIVERY TRANSACTIONS
// ============================================

// Block 1
const block1Data = [
    {
        farmer: "MUGABO",
        product: "Tea",
        quantity: "100 kg"
    },
    {
        farmer: "DUSABE",
        product: "Tea",
        quantity: "150 kg"
    }
];

myBlockchain.addBlock(
    new Block(1, Date.now(), block1Data)
);


// Block 2
const block2Data = [
    {
        farmer: "MUKIZA",
        product: "Tea",
        quantity: "200 kg"
    },
    {
        farmer: "MUKAMANA",
        product: "Tea",
        quantity: "120 kg"
    }
];

myBlockchain.addBlock(
    new Block(2, Date.now(), block2Data)
);


// Block 3
const block3Data = [
    {
        farmer: "MUGABO",
        product: "Tea",
        quantity: "180 kg"
    },
    {
        farmer: "DUSABE",
        product: "Tea",
        quantity: "90 kg"
    }
];

myBlockchain.addBlock(
    new Block(3, Date.now(), block3Data)
);


// ============================================
// 5. DISPLAY BLOCKCHAIN DETAILS
// ============================================

console.log("\n========== BLOCKCHAIN DETAILS ==========\n");

console.log(JSON.stringify(myBlockchain.chain, null, 2));


// ============================================
// 6. VALIDATE BEFORE TAMPERING
// ============================================

console.log("\n========== VALIDATION BEFORE TAMPERING ==========\n");

const validBeforeTampering = myBlockchain.isChainValid();

console.log("Is blockchain valid?", validBeforeTampering);


// ============================================
// 7. TAMPERING TEST
// ============================================

console.log("\n========== TAMPERING WITH BLOCK 2 ==========\n");

// Modify the transaction data in Block 2
myBlockchain.chain[2].data[0].quantity = "999 kg";

console.log("Block 2 data has been changed!");
console.log("Original quantity: 200 kg");
console.log("Modified quantity: 999 kg");


// ============================================
// 8. VALIDATE AFTER TAMPERING
// ============================================

console.log("\n========== VALIDATION AFTER TAMPERING ==========\n");

const validAfterTampering = myBlockchain.isChainValid();

console.log("Is blockchain valid?", validAfterTampering);


// ============================================
// 9. PROOF OF WORK PERFORMANCE TEST
// ============================================

console.log("\n========== MINING PERFORMANCE TEST ==========\n");

const miningResults = [];

const difficulties = [3, 4, 5];

for (const difficulty of difficulties) {

    console.log(`\nTesting difficulty ${difficulty}...`);

    const testBlock = new Block(
        1,
        Date.now(),
        {
            farmer: "TEST FARMER",
            product: "Tea",
            quantity: "100 kg"
        },
        "previousHash",
        difficulty
    );

    const miningTime = testBlock.mineBlock(difficulty);

    miningResults.push({
        difficulty: difficulty,
        nonce: testBlock.nonce,
        miningTime: miningTime.toFixed(2)
    });
}


// ============================================
// 10. DISPLAY MINING RESULTS
// ============================================

console.log("\n========== MINING RESULTS ==========\n");

console.log("Difficulty | Nonce | Mining Time");
console.log("-----------------------------------");

miningResults.forEach(result => {
    console.log(
        `${result.difficulty}          | ${result.nonce} | ${result.miningTime} ms`
    );
});

console.log("\n========== END OF BLOCKCHAIN DEMO ==========\n");