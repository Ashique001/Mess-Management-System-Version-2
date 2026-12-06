import { sumMoney } from './format.js'

/**
 * Puts each member's deposits together, keeping the order in which members
 * first appear, and notes the member's total and number of deposits on the
 * first of them, so the name and total can be shown once for the whole group.
 */
export function byMember(deposits) {
  const groups = Map.groupBy(deposits, (deposit) => deposit.memberId)
  return [...groups.values()].flatMap((own) =>
    own.map((deposit, index) =>
      index === 0
        ? {
            ...deposit,
            memberTotal: sumMoney(own.map((d) => d.amount)),
            memberCount: own.length,
          }
        : deposit,
    ),
  )
}
