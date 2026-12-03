import { Text } from '../../atoms/Text/Text'
import styles from './CaseTable.module.css'

type CaseTableProps = { head: string[]; rows: string[][] }

export function CaseTable({ head, rows }: CaseTableProps) {
  return (
    <div className={styles.wrap}>
      <div className={styles.frame}>
        <table className={styles.table}>
          <thead>
            <tr>
              {head.map((cell) => (
                <th key={cell} className={styles.cell} scope="col">
                  <Text variant="text-m" tone="secondary">
                    {cell}
                  </Text>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row[0]} className={styles.row}>
                {row.map((cell, index) => (
                  <td key={index} className={styles.cell}>
                    {index > 0 && (
                      <span className={styles.label}>
                        <Text variant="text-m" tone="secondary">
                          {head[index]}
                        </Text>
                      </span>
                    )}
                    <Text variant="text-r" tone="body">
                      {cell}
                    </Text>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
