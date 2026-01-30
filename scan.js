// FILE SCANNING SAJA UNTUK MELIHAT FILE MANA YANG SEHARUSNYA DIGANTI
// scan-media-paths.js
import fs from "fs/promises"
import path from "path"

const projectRoot = process.cwd(); // Direktori root proyek
const rendererSrcDir = path.join(projectRoot, 'src', 'renderer', 'src');
const publicAssetsDir = path.join(projectRoot, 'public');

const mediaExtensions = ['.jpg', '.png', '.jpeg', '.gif', '.svg', '.webp']
const urlPattern = new RegExp(
    `(?:src|href)\\s*=\\s*(?:(?:['"]\\/(?!app:\\/\\/)([^'"]+\\.(?:${mediaExtensions.map(ext => ext.substring(1)).join('|')})))|(?:\\{\\s*['"]\\/(?!app:\\/\\/)([^'"]+\\.(?:${mediaExtensions.map(ext => ext.substring(1)).join('|')}))['"]\\s*\\}))|url\\((?:['"]?\\/(?!app:\\/\\/)([^'"\\)]+\\.(?:${mediaExtensions.map(ext => ext.substring(1)).join('|')}))['"]?)\\)`,
    'g' // Global flag untuk mencari semua kecocokan
);

async function scanDirectory(dir) {
    let filesToScan = [];
    let entries;
    try {
        entries = await fs.readdir(dir, { withFileTypes: true });
    } catch (e) {
        console.error(`Error reading directory ${dir}:`, e);
        return []; // Return empty array if directory read fails
    }


    for (const entry of entries) {
        // --- DEBUGGING BARU START ---
        if (!entry || !entry.name) {
            console.warn(`Skipping invalid directory entry:`, entry);
            continue; // Lompati entri yang tidak valid
        }
        // --- DEBUGGING BARU END ---

        const fullPath = path.join(dir, entry.name);

        if (entry.isDirectory()) {
            filesToScan = filesToScan.concat(await scanDirectory(fullPath));
        } else if (entry.isFile() && (entry.name.endsWith('.js') || entry.name.endsWith('.jsx') || entry.name.endsWith('.ts') || entry.name.endsWith('.tsx') || entry.name.endsWith('.css'))) {
            filesToScan.push(fullPath);
        }
    }
    return filesToScan;
}

async function scanFilesForMediaPaths() {
    console.log(`Scanning for media paths in: ${rendererSrcDir}`);
    console.log(`Assuming public assets are located at: ${publicAssetsDir}`);
    console.log('----------------------------------------------------');

    const files = await scanDirectory(rendererSrcDir);
    let potentialChangesFound = 0;

    for (const file of files) {
        // --- DEBUGGING BARU START ---
        if (typeof file !== 'string' || file.trim() === '') {
            console.warn(`Skipping invalid file path in list: "${file}"`);
            continue; // Lompati jika path file tidak string atau kosong
        }
        // --- DEBUGGING BARU END ---
        try {
            const content = await fs.readFile(file, 'utf8');
            let match;
            let fileFound = false;

            // Pastikan untuk mereset lastIndex setiap kali Anda menggunakan regex yang sama pada string baru
            // Ini penting jika regex menggunakan flag 'g'
            urlPattern.lastIndex = 0; // Reset lastIndex sebelum setiap file

            while ((match = urlPattern.exec(content)) !== null) {
                // --- DEBUGGING BARU START ---
                const detectedPath = match[2] || match[4];
                if (typeof detectedPath === 'undefined') {
                    console.warn(`Regex matched "${match[0]}" but detectedPath is undefined in file: ${path.relative(projectRoot, file)}`);
                    continue; // Lompati jika detectedPath undefined
                }
                const fullAssetPath = path.join(publicAssetsDir, detectedPath);
                if (typeof fullAssetPath !== 'string') {
                    console.warn(`fullAssetPath is not a string for detectedPath: "${detectedPath}" in file: ${path.relative(projectRoot, file)}`);
                    continue; // Lompati jika fullAssetPath tidak string
                }
                // --- DEBUGGING BARU END ---

                // Periksa apakah file aset yang direferensikan benar-benar ada di folder public
                try {
                    await fs.access(fullAssetPath, fs.constants.F_OK);
                    if (!fileFound) {
                        console.log(`File: ${path.relative(projectRoot, file)}`);
                        fileFound = true;
                    }
                    console.log(`  - Line: ${content.substring(0, match.index).split('\n').length}`);
                    console.log(`    Original: "${match[0]}"`);
                    console.log(`    Suggest : "${match[0].replace(/\/(?!app:\/\/)/, 'app://')}"`);
                    console.log(`    (Asset: ${path.relative(projectRoot, fullAssetPath)} exists)`);
                    potentialChangesFound++;
                } catch (e) {
                    // console.log(`  - Info: Asset ${detectedPath} not found in public folder for file ${path.relative(projectRoot, file)}. Skipping.`);
                }
            }
            if (fileFound) {
                console.log('---');
            }

        } catch (error) {
            console.error(`Error processing file ${file}:`, error); // Ubah pesan error
        }
    }

    console.log('----------------------------------------------------');
    if (potentialChangesFound > 0) {
        console.log(`Scan Complete: Found ${potentialChangesFound} potential media path(s) that might need conversion to 'app://' protocol.`);
        console.log("Mohon periksa setiap saran dengan hati-hati. Tidak semua yang terdeteksi mungkin perlu diubah jika itu adalah rute React Router atau aset yang diimpor Vite.");
    } else {
        console.log("Scan Complete: No potential media paths found that start with '/' and are not 'app://'.");
    }
}

scanFilesForMediaPaths();