import React from 'react';
import { jsPDF } from "jspdf";
import { Download } from 'lucide-react';
import { ActivityData } from '../types';

interface PDFGeneratorProps {
  data: ActivityData;
}

const PDFGenerator: React.FC<PDFGeneratorProps> = ({ data }) => {
  
  // Word Search Grid Generator
  const generateWordSearchGrid = (words: string[]) => {
    const size = 12; // 12x12 grid
    const grid: string[][] = Array(size).fill(null).map(() => Array(size).fill(''));
    
    // Simple placement algorithm
    const placeWord = (word: string) => {
      const directions = [[0, 1], [1, 0], [1, 1]]; // Horizontal, Vertical, Diagonal
      const cleanWord = word.toUpperCase().replace(/[^A-Z]/g, '');
      
      let placed = false;
      let attempts = 0;
      
      while (!placed && attempts < 50) {
        attempts++;
        const dir = directions[Math.floor(Math.random() * directions.length)];
        const row = Math.floor(Math.random() * size);
        const col = Math.floor(Math.random() * size);
        
        // Check bounds
        if (row + dir[0] * cleanWord.length >= size || col + dir[1] * cleanWord.length >= size) continue;
        
        // Check overlap
        let fits = true;
        for (let i = 0; i < cleanWord.length; i++) {
          const currentCell = grid[row + dir[0] * i][col + dir[1] * i];
          if (currentCell !== '' && currentCell !== cleanWord[i]) {
            fits = false;
            break;
          }
        }
        
        if (fits) {
          for (let i = 0; i < cleanWord.length; i++) {
            grid[row + dir[0] * i][col + dir[1] * i] = cleanWord[i];
          }
          placed = true;
        }
      }
      return placed;
    };

    words.forEach(placeWord);

    // Fill empty spaces
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    for(let i=0; i<size; i++) {
        for(let j=0; j<size; j++) {
            if(grid[i][j] === '') {
                grid[i][j] = letters.charAt(Math.floor(Math.random() * letters.length));
            }
        }
    }
    return grid;
  };

  const generatePDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    const contentWidth = pageWidth - (margin * 2);
    let yPos = 20;

    // Helper to add text and update Y position
    const addText = (text: string, fontSize: number, fontStyle: string = "normal", align: "left" | "center" | "right" | "justify" = "left", color: [number, number, number] = [0, 0, 0], maxWidth?: number) => {
      doc.setFont("helvetica", fontStyle);
      doc.setFontSize(fontSize);
      doc.setTextColor(color[0], color[1], color[2]);
      
      const widthToUse = maxWidth || contentWidth;
      const lines = doc.splitTextToSize(text, widthToUse);
      
      // Check page break before printing
      if (yPos + (lines.length * fontSize * 0.4) > pageHeight - margin) {
          doc.addPage();
          yPos = 20;
      }

      doc.text(lines, align === "center" ? pageWidth / 2 : margin, yPos, { align: align });
      yPos += (lines.length * fontSize * 0.4) + 5;
    };

    const addLine = () => {
        doc.setDrawColor(200, 200, 200);
        doc.line(margin, yPos, pageWidth - margin, yPos);
        yPos += 10;
    }

    // --- PAGE 1: Story & Quiz ---
    
    // Header
    addText(data.title, 24, "bold", "center", [76, 201, 240]); 
    yPos += 2;
    addText(`${data.bibleReference} • Nível ${data.difficulty === 'easy' ? 'Fácil' : data.difficulty === 'medium' ? 'Médio' : 'Difícil'}`, 12, "italic", "center", [100, 100, 100]);
    yPos += 10;

    // Memory Verse
    const verseHeight = 25;
    doc.setDrawColor(255, 209, 102); 
    doc.setFillColor(255, 250, 235);
    doc.roundedRect(margin, yPos, contentWidth, verseHeight, 3, 3, 'FD');
    yPos += 8;
    addText(`Versículo: "${data.memoryVerse}"`, 11, "bold", "center", [80, 80, 80]);
    yPos += 15;

    // Story
    addText("A História", 16, "bold", "left", [114, 9, 183]); 
    addText(data.storySummary, 12, "normal", "justify");
    
    yPos += 5;
    addLine();

    // Questions
    addText("Perguntas", 16, "bold", "left", [114, 9, 183]);
    data.questions.forEach((q, index) => {
        addText(`${index + 1}. ${q.question}`, 12, "bold");
        q.options.forEach(opt => {
            if (yPos > pageHeight - margin) { doc.addPage(); yPos = 20; }
            doc.rect(margin + 5, yPos - 4, 4, 4); 
            doc.text(opt, margin + 12, yPos);
            yPos += 7;
        });
        yPos += 3;
    });

    // --- PAGE 2: Activities ---
    doc.addPage();
    yPos = 20;

    // Word Search
    addText("Caça-Palavras", 18, "bold", "center", [6, 214, 160]);
    yPos += 5;
    
    // Generate and Draw Grid
    const grid = generateWordSearchGrid(data.wordSearchWords);
    const cellSize = 10;
    const gridWidth = grid.length * cellSize;
    const startX = (pageWidth - gridWidth) / 2;
    
    doc.setFont("courier", "bold");
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);

    grid.forEach((row, rIdx) => {
        row.forEach((cell, cIdx) => {
            doc.text(cell, startX + (cIdx * cellSize) + 3, yPos + (rIdx * cellSize) + 7);
            doc.rect(startX + (cIdx * cellSize), yPos + (rIdx * cellSize), cellSize, cellSize);
        });
    });
    
    yPos += (grid.length * cellSize) + 10;

    // Word List
    doc.setFont("helvetica", "normal");
    addText("Encontre as palavras:", 12, "bold", "center");
    addText(data.wordSearchWords.join("  •  "), 12, "normal", "center");
    
    yPos += 15;
    addLine();

    // Coloring Page
    if (yPos > pageHeight - 100) {
        doc.addPage();
        yPos = 20;
    }

    addText("Para Colorir", 18, "bold", "center", [247, 37, 133]);
    
    if (data.coloringPageBase64) {
        const imgProps = doc.getImageProperties(`data:image/png;base64,${data.coloringPageBase64}`);
        const imgWidth = 150;
        const imgHeight = (imgProps.height * imgWidth) / imgProps.width;
        const xCent = (pageWidth - imgWidth) / 2;
        
        // If image doesn't fit, add page
        if (yPos + imgHeight > pageHeight - margin) {
            doc.addPage();
            yPos = 20;
            addText("Para Colorir", 18, "bold", "center", [247, 37, 133]);
        }
        
        doc.addImage(`data:image/png;base64,${data.coloringPageBase64}`, 'PNG', xCent, yPos, imgWidth, imgHeight);
        yPos += imgHeight + 10;
    } else {
        // Fallback drawing box
        addText(data.drawingPrompt, 12, "normal", "center");
        doc.rect(margin, yPos, contentWidth, 100);
    }
    
    // Footer on last page
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(10);
        doc.setTextColor(150, 150, 150);
        doc.text(`Gerado por BibleKids Creator - Página ${i}/${totalPages}`, pageWidth / 2, pageHeight - 10, { align: "center" });
    }

    doc.save(`${data.title.replace(/\s+/g, '_').toLowerCase()}.pdf`);
  };

  return (
    <button
      onClick={generatePDF}
      className="flex items-center gap-2 bg-brand-green hover:bg-green-500 text-white font-bold py-3 px-6 rounded-full shadow-lg transition-transform transform hover:scale-105 active:scale-95"
    >
      <Download size={24} />
      Baixar PDF Completo
    </button>
  );
};

export default PDFGenerator;