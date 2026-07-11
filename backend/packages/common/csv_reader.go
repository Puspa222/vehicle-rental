package common

import (
	"encoding/csv"
	"errors"
	"fmt"
	"log"
	"os"

	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
)

type CSVReader struct {
	logger framework.Logger
}

func NewCSVReader(logger framework.Logger) *CSVReader {
	return &CSVReader{
		logger,
	}
}

// ReadCSV reads a CSV file from the specified file path and returns the records
func (r *CSVReader) ReadCSV(filePath string) ([][]string, error) {
	// Check if the file path is provided
	if filePath == "" {
		r.logger.Error("[csvReader] error: empty file path provided")
		return nil, errors.New("file path cannot be empty")
	}

	// Open the CSV file
	file, err := os.Open(filePath)
	if err != nil {
		return nil, fmt.Errorf("failed to open file: %w", err)
	}
	defer func() {
		// Ensure the file is closed properly
		if cerr := file.Close(); cerr != nil {
			log.Printf("Warning: failed to close file: %v\n", cerr)
		}
	}()

	// Create a CSV reader
	reader := csv.NewReader(file)

	// Read all the records from the file
	records, err := reader.ReadAll()
	if err != nil {
		return nil, fmt.Errorf("failed to read CSV file: %w", err)
	}

	// Check if the file is empty (no records)
	if len(records) == 0 {
		return nil, errors.New("the CSV file is empty")
	}

	return records, nil
}
