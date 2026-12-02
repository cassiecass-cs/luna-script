package main

import (
	"os"
	"path/filepath"

	"github.com/wailsapp/wails/v3/pkg/application"
)

type FileService struct{}

type OpenedFile struct {
	Path    string `json:"path"`
	Content string `json:"content"`
}

func (f *FileService) OpenFileDialog(title string) (*OpenedFile, error) {
	dialog := application.Get().Dialog.OpenFile()
	if title != "" {
		dialog.SetTitle(title)
	}

	selectedPath, err := dialog.PromptForSingleSelection()
	if err != nil {
		return nil, err
	}

	// El usuario canceló el diálogo
	if selectedPath == "" {
		return nil, nil
	}

	content, err := f.ReadFile(selectedPath)
	if err != nil {
		return nil, err
	}

	return &OpenedFile{
		Path:    selectedPath,
		Content: content,
	}, nil
}

func (f *FileService) ReadFile(filePath string) (string, error) {
	data, err := os.ReadFile(filePath)
	if err != nil {
		return "", err
	}

	return string(data), nil
}

func (f *FileService) SaveFileAs(defaultName string, content string) (string, error) {
	if defaultName == "" {
		defaultName = "sin-titulo.txt"
	}

	dialog := application.Get().Dialog.SaveFile()
	dialog.SetFilename(defaultName)

	selectedPath, err := dialog.PromptForSingleSelection()
	if err != nil {
		return "", err
	}

	// El usuario canceló el diálogo
	if selectedPath == "" {
		return "", nil
	}

	if err := f.SaveFile(selectedPath, content); err != nil {
		return "", err
	}

	return selectedPath, nil
}

func (f *FileService) SaveFile(filePath string, content string) error {
	dir := filepath.Dir(filePath)

	if dir != "." && dir != "" {
		if err := os.MkdirAll(dir, 0755); err != nil {
			return err
		}
	}

	return os.WriteFile(filePath, []byte(content), 0644)
}
