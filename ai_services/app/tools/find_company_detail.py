from langchain.tools import tool
import requests
import urllib3
from bs4 import BeautifulSoup

urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

def extract_company_details(html_content: str):
    """
    Extracts structured company details from HTML response.
    
    Args:
        html_content: The HTML content to parse
        
    Returns:
        Dictionary containing extracted details or None if not found
    """
    soup=BeautifulSoup(html_content,"html.parser")

    table=soup.find("table",id=lambda x: x and "companyDetails" in x)
    if not table:
        return None 
    rows = table.find_all("tr")

    companies = []

    for row in rows:
        cols = row.find_all("td")

        if len(cols) < 8:
            continue

        companies.append({
            "s_no": cols[0].get_text(strip=True),
            "nepali_name": cols[1].get_text(strip=True),
            "english_name": cols[2].get_text(strip=True),
            "registration_number": cols[3].get_text(strip=True),
            "registration_date_bs": cols[4].get_text(strip=True),
            "company_type": cols[5].get_text(strip=True),
            "address": cols[6].get_text(strip=True),
            "recent_communication": cols[7].get_text(strip=True),
        })

    return companies

@tool
def search_company(cr_no:int)->list[dict]:
    """_summary_

    Args:
        cr_no (int): Company registration No 

    Raises:
        Exception: Cannot fetch data

    Returns:
        Html text of company details
    """
    session=requests.Session()
    url="https://application.ocr.gov.np/faces/CompanyDetails.jsp"
    response=session.get(url,verify=False)
    soup=BeautifulSoup(response.content,"html.parser")
    view_state_tag=soup.find("input",{"name":"javax.faces.ViewState"})
    if not view_state_tag:
        raise Exception("could not fetch view state")
    view_state = view_state_tag["value"]
    payload = {
        "j_id_jsp_826405674_6": "j_id_jsp_826405674_6",
        "j_id_jsp_826405674_6:registrationNumber": str(cr_no),
        "j_id_jsp_826405674_6:j_id_jsp_826405674_16": "Search",
        "javax.faces.ViewState": view_state
    }
    result = session.post(
        url,
        data=payload,
        verify=False
    )
    return extract_company_details(result.text)

