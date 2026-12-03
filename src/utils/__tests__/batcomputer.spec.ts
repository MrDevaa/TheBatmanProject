import { describe, it, expect } from 'vitest'
import { runCommand } from '../batcomputer'

describe('Batcomputer', () => {
  it('affiche l’aide', () => {
    expect(runCommand('aide').lines[0]).toBe('COMMANDES DISPONIBLES')
  })

  it('ouvre un dossier par nom ou vrai nom, sans accents', () => {
    expect(runCommand('dossier joker').lines[0]).toContain('LE JOKER')
    expect(runCommand('dossier nygma').lines[0]).toContain('LE SPHINX')
    expect(runCommand('DOSSIER epouvantail').lines[0]).toContain("L'ÉPOUVANTAIL")
  })

  it('trouve un film et un lieu', () => {
    expect(runCommand('film dark knight').lines[0]).toContain('THE DARK KNIGHT (2008)')
    expect(runCommand('lieu arkham').lines[0]).toContain("ASILE D'ARKHAM")
  })

  it('liste les ennemis avec leur niveau de menace', () => {
    const lines = runCommand('liste ennemis').lines
    expect(lines.some((l) => l.includes('[EXTRÊME] Le Joker'))).toBe(true)
  })

  it('signale les erreurs et les effets', () => {
    expect(runCommand('pizza').effect).toBe('error')
    expect(runCommand('dossier superman').effect).toBe('error')
    expect(runCommand('signal').effect).toBe('alarm')
    expect(runCommand('effacer').clear).toBe(true)
  })
})
