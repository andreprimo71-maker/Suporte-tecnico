@echo off
echo ==============================================================================
echo Publicando Suporte Tecnico no GitHub (andreprimo71-maker/Suporte-tecnico)
echo ==============================================================================
git push -u origin main
if %ERRORLEVEL% EQU 0 (
    echo.
    echo ==============================================================================
    echo [SUCESSO] Repositorio publicado no GitHub com sucesso!
    echo Acesse: https://github.com/andreprimo71-maker/Suporte-tecnico
    echo ==============================================================================
) else (
    echo.
    echo ==============================================================================
    echo [INFO] Caso o GitHub solicite login ou Personal Access Token (PAT),
    echo realize a autenticacao ou utilize o GitHub CLI (gh auth login).
    echo ==============================================================================
)
pause
