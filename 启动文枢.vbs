Option Explicit
Dim ws, fso, folder
Set ws = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
folder = fso.GetParentFolderName(WScript.ScriptFullName)
ws.CurrentDirectory = folder
ws.Run "cmd /k node server.js", 1, False
