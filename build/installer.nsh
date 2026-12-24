!macro customInit
  nsExec::ExecToLog 'taskkill /IM "Hacker Avatar.exe" /F'
  Sleep 700
!macroend

!macro customUnInstall
  nsExec::ExecToLog 'taskkill /IM "Hacker Avatar.exe" /F'
  Sleep 500
!macroend
